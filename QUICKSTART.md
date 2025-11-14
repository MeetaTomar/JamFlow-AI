# Quick Start Guide

## Development (Local - Qwen)
```bash
npm start
```
Uses Qwen with local proxy. Requires ION VPN.

## Production Build (Published Plugin - Gemini)
```bash
npm run build:prod
```
Self-sufficient - works everywhere, no proxy needed.

---

## What's the Difference?

### Development (Qwen)
- ✅ Uses ION's Qwen3-32B model
- ✅ Auto-starts CORS proxy
- ✅ Auto-rebuilds on changes
- ⚠️ Requires: `npm start` + ION VPN

### Production (Gemini)
- ✅ Uses Google Gemini (free tier)
- ✅ No proxy needed
- ✅ Works anywhere
- ✅ Self-sufficient plugin

---

## Commands

| Command | Config | What It Does |
|---------|--------|--------------|
| `npm start` | Qwen (dev) | Start proxy + watchers |
| `npm run build` | Current | One-time build |
| `npm run build:prod` | Gemini (prod) | Production build (minified) |
| `npm run config:dev` | Switch to Qwen | Manual config switch |
| `npm run config:prod` | Switch to Gemini | Manual config switch |

---

## Files

- `config/config.ini` - **Active config** (auto-generated)
- `config/config.dev.ini` - Development template (Qwen)
- `config/config.prod.ini` - Production template (Gemini)

Don't edit `config.ini` directly - it gets overwritten!

---

## Workflow

### Local Development:
```bash
npm start
# Edit code → auto-rebuilds
# Test in Figma
```

### Publish Plugin:
```bash
npm run build:prod
# Upload dist/code.js to Figma
```

---

## Self-Sufficient Production Options

### ✅ Option 1: Use Gemini (Current Setup)
```bash
npm run build:prod
```
Done! Plugin works everywhere.

### ⚙️ Option 2: Deploy Qwen Proxy to Cloud
```bash
vercel deploy
# Get URL: https://your-proxy.vercel.app
# Edit config.prod.ini to use that URL
npm run build:prod
```

### 🔧 Option 3: Ask ION to Enable CORS
Contact ION infrastructure team to enable CORS on Qwen endpoint.
Then update `config.prod.ini`:
```ini
endpoint_url = https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b/v1/chat/completions
```

---

## Troubleshooting

**"Failed to fetch" errors:**
```bash
# Check if proxy is running
lsof -ti:3000

# Restart
npm start
```

**Plugin not updating:**
```bash
# Force rebuild
npm run build
# Reload plugin in Figma
```

**Wrong AI provider:**
```bash
# Check current config
cat config/config.ini | grep provider

# Switch to dev (Qwen)
npm run config:dev

# Switch to prod (Gemini)
npm run config:prod
```
