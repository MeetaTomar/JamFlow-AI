# Analytics Quick Reference

## Export Analytics Data

```bash
npm run analytics:export
```

Output: `analytics-reports/YYYY/MM/analytics-report-YYYY-MM-DDTHH-MM-SS.xlsx`

Example: `analytics-reports/2025/11/analytics-report-2025-11-17T14-19-42.xlsx`

## Excel Report Sheets

1. **Summary** - Overall stats and top events
2. **All Events** - Complete event log  
3. **Daily Stats** - Daily breakdown
4. **Sessions** - Session information
5. **Categories Breakdown** - Events by category

## Key Tracked Events

| Event | Category | Triggered When |
|-------|----------|----------------|
| `plugin_opened` | session | Plugin launches |
| `page_viewed` | navigation | User switches pages |
| `diagram_generated` | diagram | Diagram created (any source) |
| `template_generated` | template | Template used to create diagram |
| `template_prompt_viewed` | template | User expands template prompt |
| `json_validation` | feature | JSON validated successfully |
| `error_occurred` | error | Any error happens |

## Event Properties

Each event includes:
- `timestamp` - When it occurred
- `sessionId` - Anonymous session identifier  
- `eventName` - What happened
- `eventCategory` - Event type
- `properties` - Event-specific data (e.g., diagramType, source)

## Data Files

- Events: `data/analytics-events.json`
- Sessions: `data/analytics-sessions.json`
- Reports: `analytics-reports/YYYY/MM/*.xlsx`

## Power BI Steps

1. Export: `npm run analytics:export`
2. Power BI → Get Data → Excel
3. Navigate to: `analytics-reports/YYYY/MM/`
4. Select: `analytics-report-YYYY-MM-DDTHH-MM-SS.xlsx`
5. Import sheets: Summary, Daily Stats, Categories Breakdown
6. Create visualizations

## Privacy

- Anonymous (no user identification)
- Local storage only
- No external servers
- Auto-deletes data older than 5 years
