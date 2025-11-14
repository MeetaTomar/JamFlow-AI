# Error Handling & User Feedback

## Overview
The plugin now uses **Material Design 3 Snackbars** for all error messages and notifications, following Google's best practices for non-intrusive, actionable user feedback.

## Error Types & Messages

### Network & Authentication Errors

| Error Code | User Message | Action Available |
|------------|--------------|------------------|
| 403 (Missing Token) | "Network access denied. Please connect to ION VPN and try again." | ✅ Retry |
| 403 (Auth Failed) | "Access denied. Ensure you are connected to ION VPN." | ✅ Retry |
| 401 | "API key is invalid or expired. Please contact IT support." | ❌ No action |
| 429 | "Rate limit exceeded. Please wait a moment and try again." | ✅ Retry |
| 500/502/503 | "AI service is temporarily unavailable. Please try again in a few minutes." | ✅ Retry |
| 504 | "Request timed out. The document may be too large. Try with a smaller document." | ❌ No action |
| Network Error | "Cannot connect to AI service. Please check your network connection and VPN status." | ✅ Retry |

### Document Processing Errors

| Scenario | User Message | Type |
|----------|--------------|------|
| No diagrams found | "No diagrams detected in the document." | ⚠️ Warning |
| Parse error | "Parse error: [specific error]" | ❌ Error |
| File read error | "Failed to read file" | ❌ Error |
| Invalid JSON | "Invalid JSON: [specific error]" | ❌ Error |

### Success Messages

| Action | User Message | Type |
|--------|--------------|------|
| Diagram extracted | "Diagram extracted successfully!" | ✅ Success |
| Diagram generated | "[Generated message]" | ✅ Success |
| Template loaded | "✓ Template loaded: [name]" | ✅ Success |

## Snackbar Features

### Material Design 3 Compliance
- **Position**: Bottom-center, 16px from edge
- **Animation**: Slide up with fade-in (300ms cubic-bezier)
- **Duration**: 
  - Error messages: 7 seconds
  - Other messages: 4 seconds
- **Colors**:
  - Error: `var(--md-sys-color-error)` (#BA1A1A)
  - Warning: Orange (#F57C00)
  - Success: Green (#2E7D32)
  - Info: `var(--md-sys-color-inverse-surface)`

### Interactive Elements
- **Retry Action**: Available for recoverable errors (auth, network, rate limits)
- **Auto-dismiss**: All messages auto-hide after duration
- **Icons**: Material Design icons for each message type:
  - ❌ Error icon
  - ⚠️ Warning icon
  - ✅ Check icon
  - ℹ️ Info icon

## Implementation

### TypeScript (Service Layer)
```typescript
// QwenAIService.ts - Detailed error messages
if (response.status === 403) {
  if (errorText.includes('Missing Authentication Token')) {
    throw new Error('Network access denied. Please connect to ION VPN and try again.');
  }
  // ... more specific error handling
}
```

### JavaScript (UI Layer)
```javascript
// ui.js - Snackbar with retry action
showSnackbar(msg.error, 'error', () => {
  const analyzeBtn = document.getElementById('ai-analyze-btn');
  if (analyzeBtn) analyzeBtn.click();
});
```

## Best Practices Applied

1. **User-Friendly Language**: No technical jargon or status codes in primary message
2. **Actionable Guidance**: Tell users exactly what to do ("connect to ION VPN")
3. **Retry Capability**: Errors that might be temporary include a retry button
4. **Context Preservation**: Errors don't interrupt workflow
5. **Visual Hierarchy**: Icons + color coding for quick scanning
6. **Accessibility**: ARIA labels, semantic HTML, keyboard navigation
7. **Debug Logging**: Technical details logged to debug console for troubleshooting

## VPN Requirement

The API endpoint requires **ION Internal Network/VPN** access:
- Endpoint: `https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b`
- Authentication: `x-api-key` header (AWS API Gateway)
- Most 403 errors indicate VPN is not connected

## Testing Error States

To test error handling:
1. Disconnect from VPN → Should show VPN error with retry
2. Upload invalid file → Should show parse error
3. Use empty document → Should show warning about no diagrams
4. Network offline → Should show connection error

## Debug Console

All errors are also logged to the debug console (accessible via toggle button):
- Timestamp for each event
- Full error details
- Request/response data
- Color-coded by severity
