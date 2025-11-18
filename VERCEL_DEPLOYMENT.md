# Vercel Deployment Guide for Qwen Proxy

## Overview
The plugin now uses environment-based config loading:
- **Development**: Uses `config.dev.ini` (localhost proxy)
- **Production**: Uses `config.prod.ini` (Vercel proxy)

## Step 1: Deploy Qwen Proxy to Vercel

### Option A: Using Vercel CLI (Recommended)

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

3. Deploy from project root:
```bash
vercel
```

4. Follow prompts:
   - Set up and deploy: **Yes**
   - Project name: `jamflow-qwen-proxy` (or your choice)
   - Directory: `.` (current directory)
   - Modify settings: **No**

5. After deployment, you'll get a URL like:
   ```
   https://jamflow-qwen-proxy.vercel.app
   ```

### Option B: Using Vercel Dashboard

1. Go to https://vercel.com/new
2. Import your GitHub repository `IONOscar/JamFlow-AI`
3. Configure:
   - Framework Preset: **Other**
   - Build Command: (leave empty)
   - Output Directory: (leave empty)
4. Add Environment Variable:
   - Key: `QWEN_API_KEY`
   - Value: `crCiP6UYWV3vKzip8KpjE7J0ptSnBrZR3nyqlQnk`
5. Click **Deploy**

## Step 2: Update Production Config

Edit `config/config.prod.ini` and replace the placeholder:

```ini
[qwen_api]
endpoint_url = https://YOUR_ACTUAL_VERCEL_URL.vercel.app/v1/chat/completions
```

For example:
```ini
[qwen_api]
endpoint_url = https://jamflow-qwen-proxy.vercel.app/v1/chat/completions
```

## Step 3: Rebuild and Republish Plugin

```bash
npm run build
```

Then republish your plugin in Figma with the updated build.

## Step 4: Test

1. Open a published FigJam file
2. Run your plugin
3. Check browser console - it should now connect to your Vercel URL instead of localhost

## Troubleshooting

### Error: "Refused to connect" in production

Check that:
1. ✅ Vercel proxy is deployed and accessible
2. ✅ `config.prod.ini` has correct Vercel URL
3. ✅ `manifest.json` includes `"https://*.vercel.app"` in allowedDomains
4. ✅ Plugin was rebuilt after config changes

### Error: "fetch failed" from Vercel

Check Vercel logs:
```bash
vercel logs
```

Common issues:
- QWEN_API_KEY environment variable not set
- ION AWS endpoint not accessible from Vercel

### Development still works with localhost

Yes! The config loader automatically uses:
- `config.dev.ini` when running in development mode
- `config.prod.ini` when plugin is published

## Current Setup

✅ Environment-based config loading implemented
✅ Vercel serverless function ready (`vercel/cors-proxy-serverless.js`)
✅ Manifest allows `*.vercel.app` domain
✅ Production config ready for Vercel URL

**Next step**: Deploy to Vercel and update the URL in `config.prod.ini`
