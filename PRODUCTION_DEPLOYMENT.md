# Production Deployment Guide

## Problem
Figma plugins run in browser sandbox → Can't start Node.js proxy → Need cloud solution

## Solutions Ranked by Simplicity

### ✅ Option 1: Use Gemini (Easiest - No Infrastructure Needed)

**Pros:**
- ✅ No proxy needed (Google has CORS enabled)
- ✅ No deployment required
- ✅ Works immediately
- ✅ Free tier: 15 req/min, 250K tokens/min
- ✅ Self-sufficient plugin

**Setup:**
1. Change one line in `config/config.ini`:
   ```ini
   provider = gemini  # Change from "qwen" to "gemini"
   ```

2. Rebuild:
   ```bash
   npm run build
   ```

3. Done! Plugin works anywhere, no proxy needed.

**When to use:** Production deployment for users outside ION network

---

### ⚙️ Option 2: Deploy Proxy to Cloud (Medium Complexity)

**Pros:**
- ✅ Keep using Qwen
- ✅ Self-sufficient once deployed
- ✅ Works for all users

**Cons:**
- ⚠️ Requires cloud deployment
- ⚠️ Costs money (small)
- ⚠️ Requires VPN for AWS endpoint access

#### Deploy to Vercel (Recommended)

1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Deploy:
   ```bash
   vercel deploy
   ```

3. Get your URL (e.g., `https://your-proxy.vercel.app`)

4. Update `config/config.ini`:
   ```ini
   endpoint_url = https://your-proxy.vercel.app/v1/chat/completions
   ```

5. Rebuild and publish:
   ```bash
   npm run build
   ```

**Files included:**
- `vercel/cors-proxy-serverless.js` - Serverless function
- `vercel.json` - Vercel configuration

**Cost:** Free tier covers most usage

---

### 🔧 Option 3: Ask ION to Enable CORS on AWS (Best Long-term)

**Request from ION Infrastructure Team:**

> "Please enable CORS headers on the Qwen API Gateway endpoint:
> 
> Endpoint: `https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b`
> 
> Required headers:
> - `Access-Control-Allow-Origin: *`
> - `Access-Control-Allow-Methods: POST, OPTIONS`
> - `Access-Control-Allow-Headers: Content-Type, x-api-key`
> 
> This will allow Figma plugins to call the API directly from browser."

**Once enabled:**
```ini
# config/config.ini
endpoint_url = https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b/v1/chat/completions
```

No proxy needed! ✅

---

## Recommended Approach

### For Internal ION Users Only:
```ini
provider = qwen
endpoint_url = http://localhost:3000/v1/chat/completions
```
Users run: `npm start` before using plugin

### For Published Plugin (All Users):
```ini
provider = gemini
```
Works everywhere, no setup needed ✅

### For ION-Only Published Plugin:
Deploy proxy to Vercel/Netlify:
```ini
provider = qwen
endpoint_url = https://ion-figma-proxy.vercel.app/v1/chat/completions
```

---

## Configuration Templates

### Development (Local):
```ini
[api]
provider = qwen

[qwen_api]
endpoint_url = http://localhost:3000/v1/chat/completions
```

### Production (Gemini):
```ini
[api]
provider = gemini

# No endpoint_url needed - uses gemini_api section
```

### Production (Qwen + Cloud Proxy):
```ini
[api]
provider = qwen

[qwen_api]
endpoint_url = https://your-proxy.vercel.app/v1/chat/completions
```

---

## Build Commands

### Development Build:
```bash
npm run build
```

### Production Build (with Gemini):
```bash
# 1. Update config to use gemini
# 2. Build
npm run build:prod
```

### Production Build (with Cloud Proxy):
```bash
# 1. Deploy proxy: vercel deploy
# 2. Update config with proxy URL
# 3. Build
npm run build:prod
```

---

## My Recommendation

**For a self-sufficient published plugin:**

1. **Switch to Gemini** (1 line change)
2. **Keep Qwen for local development** (better for ION internal data)

Use both:
- Development config (Qwen): `config/config.dev.ini`
- Production config (Gemini): `config/config.ini`

Script to switch:
```bash
# For development
cp config/config.dev.ini config/config.ini
npm start

# For production build
cp config/config.prod.ini config/config.ini
npm run build:prod
```

This gives you:
✅ Fast local dev with Qwen (ION data)
✅ Zero-config plugin for users (Gemini)
✅ No cloud costs
✅ Self-sufficient deployment
