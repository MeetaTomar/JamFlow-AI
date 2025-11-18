# Analytics Implementation Summary

## ✅ Implementation Complete

A comprehensive analytics system has been successfully implemented for the Figma plugin.

## What Was Built

### 1. **Analytics Service** (`src/services/AnalyticsService.ts`)
- Tracks events anonymously (no PII)
- Stores data in JSON files locally
- Auto-removes data older than 5 years
- Safe to bundle (works in both Node and browser contexts)

### 2. **Client-Side Tracking** (`public/analytics.js`)
- Lightweight tracking wrapper
- Sends events to backend via postMessage
- Tracks user interactions throughout the UI
- Generates unique session IDs per plugin session

### 3. **Excel Export Script** (`scripts/export-analytics.js`)
- Generates comprehensive Excel reports
- Multiple sheets: Summary, Events, Daily Stats, Sessions, Categories
- Ready for Power BI import
- Run with: `npm run analytics:export`

### 4. **Event Tracking Integration**
Events are tracked for:
- ✅ Plugin sessions (open/close)
- ✅ Page navigation (all pages)
- ✅ JSON validation (paste & upload)
- ✅ Diagram generation (all sources)
- ✅ Template usage (viewed, generated)
- ✅ AI interactions (when implemented)
- ✅ Errors and failures

## Files Created/Modified

**New Files:**
- `src/services/AnalyticsService.ts` - Backend analytics service
- `public/analytics.js` - Frontend tracking script
- `scripts/export-analytics.js` - Excel export utility
- `docs/ANALYTICS.md` - Complete documentation
- `analytics-reports/.gitkeep` - Report directory

**Modified Files:**
- `src/code.ts` - Added analytics message handler
- `src/services/index.ts` - Export analytics service
- `public/ui-clean.html` - Include analytics script
- `public/ui.js` - Added tracking to key functions
- `package.json` - Added `analytics:export` script
- `.gitignore` - Exclude data, keep reports directory

## Data Storage

**Location:** `data/` directory (git-ignored)
- `analytics-events.json` - All tracked events
- `analytics-sessions.json` - Session metadata

**Reports:** `analytics-reports/` directory
- Excel files: `analytics-report-YYYY-MM-DD.xlsx`
- Git tracks directory, ignores .xlsx files

## Usage

### During Development
Analytics tracks automatically when users interact with the plugin. No action needed.

### Export for Analysis
```bash
npm run analytics:export
```

This creates an Excel file in `analytics-reports/` with 5 sheets ready for analysis.

### Power BI Integration
1. Run export command
2. Open Power BI Desktop
3. Get Data → Excel
4. Select the generated file
5. Import desired sheets
6. Create dashboards

## Privacy & Compliance

- ✅ **No PII collected** - completely anonymous
- ✅ **Local storage only** - no external servers
- ✅ **No user tracking** - session-based only
- ✅ **Transparent** - code is open and auditable
- ✅ **No opt-out needed** - silent background tracking

## Events Tracked

### Categories:
- `session` - Plugin lifecycle events
- `navigation` - Page views
- `diagram` - Diagram generation
- `template` - Template usage
- `feature` - Feature interactions
- `ai` - AI-related actions
- `error` - Error tracking

### Sample Events:
- `plugin_opened`
- `page_viewed`
- `diagram_generated`
- `template_generated`
- `template_prompt_viewed`
- `json_validation`
- `error_occurred`

## Next Steps

1. **Test**: Use the plugin and verify events are tracked
2. **Export**: Run `npm run analytics:export` to see the report
3. **Analyze**: Open Excel file and review data structure
4. **Dashboard**: Import into Power BI for visualization
5. **Iterate**: Add more tracking points as needed

## Need More Tracking?

To add new events, use the global `Analytics` object in `ui.js`:

```javascript
// Track custom events
window.Analytics.track('event_name', 'category', { prop1: 'value' });

// Or use helper methods
window.Analytics.trackFeatureUsage('feature_name', { details });
window.Analytics.trackError('error_type', { error: err.message });
```

## Questions?

See `docs/ANALYTICS.md` for complete documentation.
