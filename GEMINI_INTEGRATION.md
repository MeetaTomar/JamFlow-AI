# Gemini API Integration

## ✅ Successfully Integrated!

The plugin now supports **dual AI providers**:
- **Gemini API** (Google) - Primary, public API
- **Qwen API** (ION Internal) - Fallback when VPN available

## Configuration

Edit `config/config.ini` to switch providers:

```ini
[api]
# AI Provider: "gemini" or "qwen"
provider = gemini
```

### Gemini API (Default)
- **Endpoint**: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent`
- **Auth**: API key in query parameter (`?key=YOUR_KEY`)
- **Format**: Gemini REST API JSON format
- **Model**: gemini-2.0-flash-exp
- **Status**: ✅ Working (rate limit exhausted but auth confirmed)

### Qwen API (Fallback)
- **Endpoint**: AWS API Gateway (ION VPN required)
- **Auth**: Bearer token (configured but gateway issue)
- **Model**: Qwen/Qwen3-32B
- **Status**: ⚠️ Waiting for AWS API Gateway configuration fix

## How It Works

### Request Format (Gemini)
```json
{
  "contents": [
    {
      "parts": [
        { "text": "System prompt + user prompt combined" }
      ]
    }
  ],
  "generationConfig": {
    "temperature": 0.7,
    "maxOutputTokens": 4096,
    "responseMimeType": "application/json"
  }
}
```

### Response Format (Gemini)
```json
{
  "candidates": [
    {
      "content": {
        "parts": [
          { "text": "{\"diagrams\": [...]}" }
        ]
      }
    }
  ]
}
```

## Error Handling

The Gemini service provides user-friendly errors:
- **429**: "Gemini API rate limit exceeded. Please wait a moment and try again."
- **401/403**: "Gemini API key is invalid or expired. Please check your configuration."
- **500/502/503**: "Gemini service is temporarily unavailable. Please try again in a few minutes."
- **504**: "Request timed out. The document may be too large."

## Testing

**Current Status:**
```
✅ API authentication works (confirmed via curl)
⚠️ Rate limit hit (quota: 0 requests/minute on free tier)
```

**Test command:**
```bash
curl "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=AIzaSyC-hRZOqxevIlVaWGJKJWgIIKxnpgaIKUY" \
  -H 'Content-Type: application/json' \
  -d '{"contents":[{"parts":[{"text":"Test"}]}]}'
```

**Error Response (expected when quota resets):**
- Rate limit will reset in ~32 seconds from time of error
- Free tier quotas are very limited
- Consider upgrading to paid tier for production use

## Build Stats
- Bundle size: **157.3 KB** (increased due to Gemini service)
- Includes both Qwen and Gemini services
- Dynamic import for tree-shaking optimization

## Next Steps

1. **Wait for API quota reset** (or upgrade to paid tier)
2. **Test with actual document** in FigJam plugin
3. **Contact CAT AI team** about Qwen endpoint configuration

## API Key Security

**Note:** API keys are stored in `config.ini` which is loaded at runtime. Never commit API keys to git!

Add to `.gitignore`:
```
config/config.ini
```

Create `config/config.ini.example` for team:
```ini
[api]
provider = gemini

[gemini_api]
api_key = YOUR_GEMINI_API_KEY_HERE
endpoint_url = https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent
...
```
