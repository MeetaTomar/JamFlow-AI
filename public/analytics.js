/**
 * Client-side Analytics Tracker
 * Sends events to the Figma plugin backend for storage
 */

(function() {
  'use strict';

  // Generate a session ID (persists for the plugin session)
  let sessionId = generateSessionId();

  function generateSessionId() {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
  }

  /**
   * Track an analytics event
   * @param {string} eventName - Name of the event (e.g., 'diagram_generated')
   * @param {string} eventCategory - Category (e.g., 'diagram', 'template', 'ui')
   * @param {object} properties - Additional event properties
   */
  function trackEvent(eventName, eventCategory, properties = {}) {
    try {
      // Add session ID to properties
      const eventData = {
        type: 'track-analytics',
        sessionId: sessionId,
        eventName: eventName,
        eventCategory: eventCategory,
        properties: {
          ...properties,
          timestamp: new Date().toISOString(),
          url: window.location.href
        }
      };

      // Send to parent (Figma plugin backend)
      parent.postMessage({
        pluginMessage: eventData
      }, '*');

      console.log('📊 Analytics tracked:', eventName, properties);
    } catch (error) {
      console.error('Analytics tracking failed:', error);
      // Fail silently - never break user experience
    }
  }

  /**
   * Track page view
   * @param {string} pageName - Name of the page/view
   */
  function trackPageView(pageName) {
    trackEvent('page_viewed', 'navigation', { pageName });
  }

  /**
   * Track diagram generation
   * @param {string} diagramType - Type of diagram (user-flow, swimlane, etc.)
   * @param {string} source - How it was generated (template, paste, upload, ai)
   */
  function trackDiagramGeneration(diagramType, source, properties = {}) {
    trackEvent('diagram_generated', 'diagram', {
      diagramType,
      source,
      ...properties
    });
  }

  /**
   * Track template usage
   * @param {string} templateName - Name of the template
   * @param {string} action - Action taken (viewed, generated, edited)
   */
  function trackTemplateAction(templateName, action, properties = {}) {
    trackEvent(`template_${action}`, 'template', {
      templateName,
      ...properties
    });
  }

  /**
   * Track AI interactions
   * @param {string} action - AI action (analyze_started, analyze_completed, analyze_failed)
   * @param {object} properties - Additional properties
   */
  function trackAIAction(action, properties = {}) {
    trackEvent(`ai_${action}`, 'ai', properties);
  }

  /**
   * Track errors
   * @param {string} errorType - Type of error
   * @param {object} errorDetails - Error details
   */
  function trackError(errorType, errorDetails = {}) {
    trackEvent('error_occurred', 'error', {
      errorType,
      ...errorDetails
    });
  }

  /**
   * Track feature usage
   * @param {string} featureName - Name of the feature
   * @param {object} properties - Additional properties
   */
  function trackFeatureUsage(featureName, properties = {}) {
    trackEvent('feature_used', 'feature', {
      featureName,
      ...properties
    });
  }

  // Expose analytics API globally
  window.Analytics = {
    track: trackEvent,
    trackPageView: trackPageView,
    trackDiagramGeneration: trackDiagramGeneration,
    trackTemplateAction: trackTemplateAction,
    trackAIAction: trackAIAction,
    trackError: trackError,
    trackFeatureUsage: trackFeatureUsage
  };

  // Track initial plugin load
  trackEvent('plugin_opened', 'session', {
    userAgent: navigator.userAgent,
    screen: {
      width: window.screen.width,
      height: window.screen.height
    }
  });

  console.log('📊 Analytics initialized');
})();
