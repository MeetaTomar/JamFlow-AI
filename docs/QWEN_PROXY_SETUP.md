# Using Qwen AI with CORS Proxy

## Quick Start

### 1️⃣ Start the Proxy Server

Open a terminal and run:

```bash
npm run proxy
```

You should see:
```
╔════════════════════════════════════════════════════════════════╗
║         Qwen API CORS Proxy Server - Running                  ║
╚════════════════════════════════════════════════════════════════╝

  ✅ Local proxy: http://localhost:3000/v1/chat/completions
  ➡️  Forwarding to: https://catai-apisix.ikd.1808.aws.iongroup.net/qwen3-32b
```

### 2️⃣ Reload the Figma Plugin

The plugin is already configured to use `http://localhost:3000` - just reload it in Figma.

### 3️⃣ Use the Plugin

Upload a document and the Qwen AI will process it through the local proxy! ✨

---

## How It Works

```
Figma Plugin (Browser)
    ↓ POST request
Local Proxy (localhost:3000)
    ↓ Adds CORS headers
    ↓ Forwards to →
Qwen APISIX Gateway (ION Network)
    ↓ Response
Local Proxy
    ↓ Adds CORS headers
    ↓ Returns to →
Figma Plugin ✅
```

The proxy:
- ✅ Runs locally on your machine
- ✅ Adds CORS headers that the browser requires
- ✅ Forwards requests to the real Qwen API
- ✅ Uses your existing API key for authentication

---

## Troubleshooting

### Proxy won't start
**Error:** `Address already in use`

**Solution:** Port 3000 is taken. Stop whatever is using it, or edit `cors-proxy.js` and change `PORT = 3000` to another port (e.g., 3001).

### "Failed to fetch" in Figma
**Check:**
1. ✅ Is the proxy server running? (Look for the box in terminal)
2. ✅ Are you connected to ION VPN?
3. ✅ Does the proxy show "Proxying request..." when you try?

### Proxy shows "Proxy error"
**Likely cause:** Not connected to ION VPN

**Solution:** Connect to ION VPN and try again

### API returns 401 Unauthorized
**Cause:** Invalid or expired API key

**Solution:** Contact IT support for a new API key

---

## Stopping the Proxy

In the terminal where the proxy is running:
```
Press Ctrl+C
```

You'll see:
```
🛑 Shutting down proxy server...
✅ Server closed
```

---

## When Will This Not Be Needed?

Once the CAT AI team configures CORS headers on the APISIX gateway, you can:

1. Update `config/config.ini`:
   ```ini
   endpoint_url = https://catai-apisix.ikd.1808.aws.iongroup.net/qwen3-32b/v1/chat/completions
   ```

2. Rebuild:
   ```bash
   npm run build
   ```

3. Stop using the proxy server

Until then, the proxy is a simple workaround! 🚀

---

## Technical Details

**File:** `cors-proxy.js`  
**Protocol:** HTTP (local), HTTPS (to Qwen API)  
**CORS Headers Added:**
- `Access-Control-Allow-Origin: *`
- `Access-Control-Allow-Methods: POST, OPTIONS`
- `Access-Control-Allow-Headers: Authorization, Content-Type`

**Security:** The proxy runs locally and only forwards to the configured Qwen endpoint. It doesn't log or modify request/response data beyond adding CORS headers.
