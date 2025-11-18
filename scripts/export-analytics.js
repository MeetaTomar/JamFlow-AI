/**
 * Excel Export Script for Analytics Data
 * Exports analytics events and sessions to Excel file
 * Run with: npm run analytics:export
 */

const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');
const EVENTS_FILE = path.join(DATA_DIR, 'analytics-events.json');
const SESSIONS_FILE = path.join(DATA_DIR, 'analytics-sessions.json');

// Create organized folder structure: analytics-reports/YYYY/MM/
const now = new Date();
const year = now.getFullYear();
const month = String(now.getMonth() + 1).padStart(2, '0');
const timestamp = now.toISOString().replace(/:/g, '-').split('.')[0]; // YYYY-MM-DDTHH-MM-SS

const OUTPUT_BASE_DIR = path.join(__dirname, '../analytics-reports');
const OUTPUT_DIR = path.join(OUTPUT_BASE_DIR, String(year), month);
const OUTPUT_FILE = path.join(OUTPUT_DIR, `analytics-report-${timestamp}.xlsx`);

function loadJSONFile(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      console.warn(`File not found: ${filePath}`);
      return [];
    }
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error.message);
    return [];
  }
}

function flattenEvent(event) {
  const flattened = {
    id: event.id,
    timestamp: event.timestamp,
    date: new Date(event.timestamp).toLocaleDateString(),
    time: new Date(event.timestamp).toLocaleTimeString(),
    sessionId: event.sessionId,
    eventName: event.eventName,
    eventCategory: event.eventCategory,
    pluginVersion: event.metadata?.pluginVersion || '',
    platform: event.metadata?.platform || ''
  };

  // Flatten properties
  if (event.properties) {
    Object.keys(event.properties).forEach(key => {
      flattened[`prop_${key}`] = JSON.stringify(event.properties[key]);
    });
  }

  return flattened;
}

function generateSummaryStats(events, sessions) {
  const summary = [];
  
  // Total metrics
  summary.push({
    Metric: 'Total Events',
    Value: events.length
  });
  
  summary.push({
    Metric: 'Total Sessions',
    Value: sessions.length
  });

  summary.push({
    Metric: 'Average Events per Session',
    Value: sessions.length > 0 ? (events.length / sessions.length).toFixed(2) : 0
  });

  // Date range
  if (events.length > 0) {
    const dates = events.map(e => new Date(e.timestamp)).sort((a, b) => a - b);
    summary.push({
      Metric: 'First Event Date',
      Value: dates[0].toLocaleDateString()
    });
    summary.push({
      Metric: 'Last Event Date',
      Value: dates[dates.length - 1].toLocaleDateString()
    });
  }

  // Event categories breakdown
  const categories = {};
  events.forEach(e => {
    categories[e.eventCategory] = (categories[e.eventCategory] || 0) + 1;
  });

  summary.push({ Metric: '', Value: '' }); // Empty row
  summary.push({ Metric: 'Events by Category', Value: '' });
  
  Object.entries(categories).forEach(([category, count]) => {
    summary.push({
      Metric: `  ${category}`,
      Value: count
    });
  });

  // Top events
  const eventCounts = {};
  events.forEach(e => {
    eventCounts[e.eventName] = (eventCounts[e.eventName] || 0) + 1;
  });

  const topEvents = Object.entries(eventCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  summary.push({ Metric: '', Value: '' }); // Empty row
  summary.push({ Metric: 'Top 10 Events', Value: '' });
  
  topEvents.forEach(([eventName, count]) => {
    summary.push({
      Metric: `  ${eventName}`,
      Value: count
    });
  });

  return summary;
}

function generateDailyStats(events) {
  const dailyStats = {};
  
  events.forEach(event => {
    const date = new Date(event.timestamp).toLocaleDateString();
    if (!dailyStats[date]) {
      dailyStats[date] = {
        date,
        totalEvents: 0,
        uniqueSessions: new Set(),
        categories: {}
      };
    }
    
    dailyStats[date].totalEvents++;
    dailyStats[date].uniqueSessions.add(event.sessionId);
    dailyStats[date].categories[event.eventCategory] = 
      (dailyStats[date].categories[event.eventCategory] || 0) + 1;
  });

  return Object.values(dailyStats).map(day => ({
    Date: day.date,
    'Total Events': day.totalEvents,
    'Unique Sessions': day.uniqueSessions.size,
    ...day.categories
  })).sort((a, b) => new Date(a.Date) - new Date(b.Date));
}

function exportToExcel() {
  console.log('📊 Starting analytics export...\n');

  // Ensure output directory exists (create year/month folders)
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    console.log(`✓ Created directory structure: ${year}/${month}`);
  }

  // Load data
  const events = loadJSONFile(EVENTS_FILE);
  const sessions = loadJSONFile(SESSIONS_FILE);

  console.log(`✓ Loaded ${events.length} events`);
  console.log(`✓ Loaded ${sessions.length} sessions\n`);

  if (events.length === 0 && sessions.length === 0) {
    console.log('⚠️  No data to export');
    return;
  }

  // Create workbook
  const workbook = XLSX.utils.book_new();

  // Sheet 1: Summary Statistics
  const summary = generateSummaryStats(events, sessions);
  const summarySheet = XLSX.utils.json_to_sheet(summary);
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

  // Sheet 2: All Events (flattened)
  if (events.length > 0) {
    const flattenedEvents = events.map(flattenEvent);
    const eventsSheet = XLSX.utils.json_to_sheet(flattenedEvents);
    XLSX.utils.book_append_sheet(workbook, eventsSheet, 'All Events');
  }

  // Sheet 3: Daily Statistics
  if (events.length > 0) {
    const dailyStats = generateDailyStats(events);
    const dailySheet = XLSX.utils.json_to_sheet(dailyStats);
    XLSX.utils.book_append_sheet(workbook, dailySheet, 'Daily Stats');
  }

  // Sheet 4: Sessions
  if (sessions.length > 0) {
    const sessionsData = sessions.map(s => ({
      'Session ID': s.sessionId,
      'Start Time': s.startTime,
      'Start Date': new Date(s.startTime).toLocaleDateString(),
      'Start Time Only': new Date(s.startTime).toLocaleTimeString(),
      'Last Activity': s.lastActivityTime,
      'Event Count': s.eventCount,
      'Duration (approx)': Math.round(
        (new Date(s.lastActivityTime) - new Date(s.startTime)) / 1000 / 60
      ) + ' min'
    }));
    const sessionsSheet = XLSX.utils.json_to_sheet(sessionsData);
    XLSX.utils.book_append_sheet(workbook, sessionsSheet, 'Sessions');
  }

  // Sheet 5: Event Categories Breakdown
  if (events.length > 0) {
    const categoryStats = {};
    events.forEach(e => {
      if (!categoryStats[e.eventCategory]) {
        categoryStats[e.eventCategory] = {
          category: e.eventCategory,
          count: 0,
          events: {}
        };
      }
      categoryStats[e.eventCategory].count++;
      categoryStats[e.eventCategory].events[e.eventName] = 
        (categoryStats[e.eventCategory].events[e.eventName] || 0) + 1;
    });

    const categoryData = [];
    Object.values(categoryStats).forEach(cat => {
      categoryData.push({
        Category: cat.category,
        'Total Count': cat.count,
        'Event Name': '',
        'Count': ''
      });
      Object.entries(cat.events).forEach(([eventName, count]) => {
        categoryData.push({
          Category: '',
          'Total Count': '',
          'Event Name': eventName,
          'Count': count
        });
      });
      categoryData.push({ Category: '', 'Total Count': '', 'Event Name': '', 'Count': '' });
    });

    const categorySheet = XLSX.utils.json_to_sheet(categoryData);
    XLSX.utils.book_append_sheet(workbook, categorySheet, 'Categories Breakdown');
  }

  // Write file
  XLSX.writeFile(workbook, OUTPUT_FILE);

  console.log(`✅ Export complete!`);
  console.log(`📁 File saved to: ${year}/${month}/analytics-report-${timestamp}.xlsx`);
  console.log(`📁 Full path: ${OUTPUT_FILE}\n`);
  console.log(`You can now:`);
  console.log(`  • Open in Excel/Numbers for analysis`);
  console.log(`  • Import into Power BI for dashboards`);
  console.log(`  • Use for custom reporting\n`);
}

// Run export
try {
  exportToExcel();
} catch (error) {
  console.error('❌ Export failed:', error);
  process.exit(1);
}
