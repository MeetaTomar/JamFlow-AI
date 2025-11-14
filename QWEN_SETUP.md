# Qwen AI Setup Guide

## Quick Start (Development)

### Single Command - Starts Everything
```bash
npm start
```
This starts:
- ✅ Build watcher (rebuilds on code changes)
- ✅ Style watcher (rebuilds CSS on changes)
- ✅ CORS proxy (enables Qwen AI API access)

### Manual Commands (if needed)
```bash
# Just the proxy
npm run proxy

# Build + watch (no proxy)
npm run dev

# One-time build
npm run build
```

## How It Works

### Local Development Architecture
```
Figma Plugin (Browser)
    ↓ (blocked by CORS)
    ↓
localhost:3000 (CORS Proxy)
    ↓ (adds CORS headers)
    ↓
AWS API Gateway VPC Endpoint
    ↓
Qwen3-32B Model (vLLM)
```

### Why We Need the Proxy
- **Problem**: Browser security (CORS) blocks direct API calls to AWS
- **Solution**: Local proxy at `localhost:3000` adds CORS headers
- **Authentication**: Converts `Bearer` token → `x-api-key` header

## Configuration

### Current Setup (config/config.ini)
```ini
provider = qwen
endpoint_url = http://localhost:3000/v1/chat/completions
model_name = Qwen/Qwen3-32B
max_tokens = 16384
api_key = crCiP6UYWV3vKzip8KpjE7J0ptSnBrZR3nyqlQnk
```

### Proxy Configuration (cors-proxy.js)
```javascript
const QWEN_API_URL = 'https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b';
const PORT = 3000;
```

## Requirements

### Network
- ✅ Must be on **ION VPN** to access VPC endpoints
- ✅ AWS API Gateway endpoint in **eu-west-1**

### Development
- Node.js v14+ 
- npm packages (already installed):
  - `concurrently` - runs multiple processes
  - `express` - proxy server
  - `node-fetch` - HTTP requests

## Troubleshooting

### "Failed to fetch" errors
1. Check if proxy is running:
   ```bash
   lsof -ti:3000
   ```
2. If not running, start it:
   ```bash
   npm start
   ```

### "Model does not exist" errors
- Correct model name: `Qwen/Qwen3-32B` (with namespace prefix)
- Verify via: `curl https://...qwen3-32b/v1/models -H "x-api-key: ..."`

### Incomplete diagrams (only 1-2 nodes)
- Check `max_tokens` in config.ini (should be 16384+)
- Lower values cause response truncation

### Dropdown not opening / infinite loop
- Fixed via capture-phase event blocking in UI
- Rebuild if issue persists: `npm run build`

## Production Deployment

**Important**: Figma plugins run in browser, cannot start Node.js processes.

### Option 1: Cloud Proxy (Recommended for Production)
Deploy cors-proxy.js to:
- AWS Lambda + API Gateway
- Vercel/Netlify serverless function
- Heroku/Railway container

Update config.ini:
```ini
endpoint_url = https://your-proxy.com/v1/chat/completions
```

### Option 2: Direct API Access (if CORS supported)
If AWS API Gateway enables CORS in future:
```ini
endpoint_url = https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b/v1/chat/completions
```

### Option 3: Switch to Gemini
Gemini has built-in CORS support:
```ini
provider = gemini
# No proxy needed!
```

## Files Reference

- `config/config.ini` - API configuration
- `cors-proxy.js` - CORS proxy server
- `src/services/QwenAIService.ts` - Qwen API integration
- `package.json` - npm scripts

## Commands Summary

| Command | What It Does |
|---------|-------------|
| `npm start` | **Start everything** (build watch + styles watch + proxy) |
| `npm run dev:full` | Same as `npm start` |
| `npm run dev` | Build + styles watch (no proxy) |
| `npm run proxy` | Just the CORS proxy |
| `npm run build` | One-time production build |
| `npm run build:watch` | Watch mode (rebuilds on changes) |

## Environment Check

Before starting development:
```bash
# 1. Check VPN connection
# 2. Verify node/npm versions
node --version  # v14+
npm --version

# 3. Install dependencies (if needed)
npm install

# 4. Start everything
npm start

# 5. Open Figma and run the plugin
```

## Success Indicators

When everything is working:
- ✅ Terminal shows: "Qwen API CORS Proxy Server running on port 3000"
- ✅ Plugin uploads succeed
- ✅ Diagrams detected with 2+ items
- ✅ Complete flowcharts with all nodes
- ✅ Dropdown menus work correctly
