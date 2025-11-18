# Analytics System

This plugin includes a built-in analytics system to track usage patterns and help improve the user experience.

## Overview

The analytics system tracks user interactions anonymously without collecting any personally identifiable information (PII). All data is stored locally in JSON files and can be exported to Excel for analysis.

## What We Track

### Events Tracked:
- **Plugin Session**: When the plugin is opened/closed
- **Page Navigation**: Which pages users visit (AI Diagrams, Templates, Paste JSON, etc.)
- **Diagram Generation**: When diagrams are created (type, source)
- **Template Usage**: Which templates are used and how often
- **Feature Usage**: JSON validation, file uploads, exports
- **Errors**: Any errors that occur (for debugging)

### Data Collected:
- Event name and category
- Timestamp
- Anonymous session ID (generated per session)
- Event-specific properties (e.g., diagram type, template name)
- No user identification, IP addresses, or personal information

## Data Storage

Analytics data is stored in two JSON files:

- `data/analytics-events.json` - All tracked events
- `data/analytics-sessions.json` - Session information

**Note**: These files are excluded from git to protect privacy.

## Exporting Analytics

To export analytics data to Excel:

```bash
npm run analytics:export
```

This generates a comprehensive Excel report with multiple sheets:
- **Summary**: Overall statistics and top events
- **All Events**: Complete event log with all properties
- **Daily Stats**: Daily breakdown of events and sessions
- **Sessions**: Session information and duration
- **Categories Breakdown**: Events grouped by category

Reports are saved to: `analytics-reports/YYYY/MM/analytics-report-YYYY-MM-DDTHH-MM-SS.xlsx`

Files are organized by year and month for easy archival and retrieval.

## Using the Data

### For Custom Dashboards:
Open the Excel file and analyze the data directly, or import specific sheets into your preferred dashboard tool.

### For Power BI:
1. Run `npm run analytics:export` to generate the Excel file
2. In Power BI Desktop: **Get Data → Excel**
3. Navigate to `analytics-reports/YYYY/MM/` folder
4. Select the exported file (e.g., `analytics-report-2025-11-17T14-19-42.xlsx`)
5. Choose which sheets to import (recommend: Summary, Daily Stats, Categories Breakdown)
6. Create visualizations using the imported data

### Recommended Visualizations:
- **Usage over time**: Line chart of daily events
- **Popular features**: Bar chart of event counts by name
- **Template popularity**: Pie chart of template usage
- **User flow**: Sankey diagram of page navigation
- **Error tracking**: Table of errors with counts

## Data Retention

- Events older than **5 years** are automatically removed
- You can manually clear data by deleting files in the `data/` directory

## Privacy

This analytics system:
- ✅ Does NOT collect personal information
- ✅ Does NOT track individual users
- ✅ Uses anonymous session IDs
- ✅ Stores all data locally
- ✅ Never sends data to external servers

## Technical Details

### Architecture:
- **Frontend**: `public/analytics.js` - Client-side tracking
- **Backend**: `src/services/AnalyticsService.ts` - Data persistence
- **Export**: `scripts/export-analytics.js` - Excel generation

### Event Structure:
```json
{
  "id": "unique-event-id",
  "timestamp": "2025-11-17T10:30:00.000Z",
  "sessionId": "session_123456_abc",
  "eventName": "diagram_generated",
  "eventCategory": "diagram",
  "properties": {
    "diagramType": "user-flow",
    "source": "template"
  },
  "metadata": {
    "pluginVersion": "1.0.0",
    "platform": "darwin"
  }
}
```

## Questions?

For questions or issues with the analytics system, check the main README or create an issue in the repository.
