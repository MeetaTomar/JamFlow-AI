/**
 * Analytics Service
 * Tracks user interactions and plugin usage without PII
 * Stores events in JSON file for later export to Excel
 * 
 * Note: This service uses Node.js APIs and should only be imported
 * in the plugin backend (code.ts), not in the UI
 */

// Only import these when running in Node environment (plugin sandbox)
let fs: any;
let path: any;

// Detect if we're in a Node-like environment
try {
  if (typeof require !== 'undefined') {
    fs = require('fs');
    path = require('path');
  }
} catch (e) {
  console.warn('Analytics: Running in non-Node environment, some features disabled');
}

// Simple UUID generator that works in any environment
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export interface AnalyticsEvent {
  id: string;
  timestamp: string;
  sessionId: string;
  eventName: string;
  eventCategory: string;
  properties?: Record<string, any>;
  metadata?: {
    pluginVersion?: string;
    platform?: string;
  };
}

export interface AnalyticsSession {
  sessionId: string;
  startTime: string;
  lastActivityTime: string;
  eventCount: number;
}

class AnalyticsService {
  private dataFilePath: string = '';
  private sessionFilePath: string = '';
  private currentSessionId: string;
  private sessionStartTime: string;
  private pluginVersion: string = '1.0.0';
  private isEnabled: boolean = false;

  constructor() {
    // Check if we have fs/path available
    if (!fs || !path) {
      console.warn('Analytics: File system not available, analytics disabled');
      this.currentSessionId = generateUUID();
      this.sessionStartTime = new Date().toISOString();
      return;
    }

    this.isEnabled = true;
    
    // Store analytics data in a 'data' directory
    const dataDir = path.join(process.cwd(), 'data');
    
    // Ensure data directory exists
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    this.dataFilePath = path.join(dataDir, 'analytics-events.json');
    this.sessionFilePath = path.join(dataDir, 'analytics-sessions.json');
    
    // Initialize files if they don't exist
    this.initializeDataFiles();
    
    // Generate session ID
    this.currentSessionId = generateUUID();
    this.sessionStartTime = new Date().toISOString();
    
    // Record session start
    this.recordSession();
  }

  private initializeDataFiles(): void {
    if (!this.isEnabled || !fs) return;
    
    if (!fs.existsSync(this.dataFilePath)) {
      fs.writeFileSync(this.dataFilePath, JSON.stringify([], null, 2));
    }
    
    if (!fs.existsSync(this.sessionFilePath)) {
      fs.writeFileSync(this.sessionFilePath, JSON.stringify([], null, 2));
    }
  }

  private recordSession(): void {
    if (!this.isEnabled || !fs) return;
    
    try {
      const sessions: AnalyticsSession[] = JSON.parse(
        fs.readFileSync(this.sessionFilePath, 'utf-8')
      );

      sessions.push({
        sessionId: this.currentSessionId,
        startTime: this.sessionStartTime,
        lastActivityTime: this.sessionStartTime,
        eventCount: 0
      });

      fs.writeFileSync(this.sessionFilePath, JSON.stringify(sessions, null, 2));
    } catch (error) {
      console.error('Failed to record session:', error);
    }
  }

  private updateSessionActivity(): void {
    if (!this.isEnabled || !fs) return;
    
    try {
      const sessions: AnalyticsSession[] = JSON.parse(
        fs.readFileSync(this.sessionFilePath, 'utf-8')
      );

      const currentSession = sessions.find(s => s.sessionId === this.currentSessionId);
      if (currentSession) {
        currentSession.lastActivityTime = new Date().toISOString();
        currentSession.eventCount++;
        fs.writeFileSync(this.sessionFilePath, JSON.stringify(sessions, null, 2));
      }
    } catch (error) {
      console.error('Failed to update session activity:', error);
    }
  }

  /**
   * Track an analytics event
   */
  public trackEvent(
    eventName: string,
    eventCategory: string,
    properties?: Record<string, any>
  ): void {
    if (!this.isEnabled || !fs) {
      console.log(`Analytics (disabled): ${eventName}`);
      return;
    }
    
    try {
      const event: AnalyticsEvent = {
        id: generateUUID(),
        timestamp: new Date().toISOString(),
        sessionId: this.currentSessionId,
        eventName,
        eventCategory,
        properties: properties || {},
        metadata: {
          pluginVersion: this.pluginVersion,
          platform: process.platform
        }
      };

      // Read existing events
      const events: AnalyticsEvent[] = JSON.parse(
        fs.readFileSync(this.dataFilePath, 'utf-8')
      );

      // Add new event
      events.push(event);

      // Clean up old events (older than 5 years)
      const fiveYearsAgo = new Date();
      fiveYearsAgo.setFullYear(fiveYearsAgo.getFullYear() - 5);
      
      const filteredEvents = events.filter(e => {
        const eventDate = new Date(e.timestamp);
        return eventDate > fiveYearsAgo;
      });

      // Write back to file
      fs.writeFileSync(this.dataFilePath, JSON.stringify(filteredEvents, null, 2));

      // Update session activity
      this.updateSessionActivity();

      console.log(`Analytics: ${eventName} tracked`);
    } catch (error) {
      console.error('Failed to track event:', error);
      // Fail silently - analytics should never break the plugin
    }
  }

  /**
   * Get all events (for export)
   */
  public getAllEvents(): AnalyticsEvent[] {
    if (!this.isEnabled || !fs) return [];
    
    try {
      return JSON.parse(fs.readFileSync(this.dataFilePath, 'utf-8'));
    } catch (error) {
      console.error('Failed to read events:', error);
      return [];
    }
  }

  /**
   * Get all sessions (for export)
   */
  public getAllSessions(): AnalyticsSession[] {
    if (!this.isEnabled || !fs) return [];
    
    try {
      return JSON.parse(fs.readFileSync(this.sessionFilePath, 'utf-8'));
    } catch (error) {
      console.error('Failed to read sessions:', error);
      return [];
    }
  }

  /**
   * Get events by date range
   */
  public getEventsByDateRange(startDate: Date, endDate: Date): AnalyticsEvent[] {
    const allEvents = this.getAllEvents();
    return allEvents.filter(event => {
      const eventDate = new Date(event.timestamp);
      return eventDate >= startDate && eventDate <= endDate;
    });
  }

  /**
   * Get event counts by category
   */
  public getEventCountsByCategory(): Record<string, number> {
    const events = this.getAllEvents();
    const counts: Record<string, number> = {};
    
    events.forEach(event => {
      counts[event.eventCategory] = (counts[event.eventCategory] || 0) + 1;
    });
    
    return counts;
  }

  /**
   * Get event counts by name
   */
  public getEventCountsByName(): Record<string, number> {
    const events = this.getAllEvents();
    const counts: Record<string, number> = {};
    
    events.forEach(event => {
      counts[event.eventName] = (counts[event.eventName] || 0) + 1;
    });
    
    return counts;
  }
}

// Export singleton instance
export const analyticsService = new AnalyticsService();
