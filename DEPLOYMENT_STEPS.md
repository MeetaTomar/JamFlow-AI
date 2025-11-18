# 🚀 Complete Deployment Steps

## ✅ What's Been Done

1. ✅ Environment-based config loading implemented
2. ✅ `config.prod.ini` configured for Qwen via Vercel
3. ✅ `manifest.json` updated with `*.vercel.app` domain
4. ✅ All changes committed locally
5. ✅ Vercel serverless function ready (`vercel/cors-proxy-serverless.js`)

## 📋 What You Need to Do

### Step 1: Push to GitHub

Your changes are committed but need to be pushed:

```bash
git push origin main
```

If you get a 403 error (token expired), update your git credentials:
```bash
# Remove old credentials
git config --unset credential.helper

# Or use GitHub CLI
gh auth login
git push origin main
```

### Step 2: Deploy to Vercel (Dashboard Method)

Since the CLI has certificate issues with your corporate network, use the dashboard:

1. **Go to**: https://vercel.com/new

2. **Import Repository**:
   - Click "Import Git Repository"
   - Select `IONOscar/JamFlow-AI`
   - Click "Import"

3. **Configure Project**:
   - **Project Name**: `jamflow-qwen-proxy` (or your choice)
   - **Framework Preset**: Other
   - **Root Directory**: `./` (leave default)
   - **Build Command**: (leave empty)
   - **Output Directory**: (leave empty)
   - **Install Command**: (leave empty)

4. **Add Environment Variables**:
   Click "Environment Variables" and add:
   - **Key**: `QWEN_API_KEY`
   - **Value**: `crCiP6UYWV3vKzip8KpjE7J0ptSnBrZR3nyqlQnk`
   - **Environment**: All (Production, Preview, Development)

5. **Deploy**:
   - Click "Deploy"
   - Wait 1-2 minutes for deployment
   - You'll get a URL like: `https://jamflow-qwen-proxy.vercel.app`

### Step 3: Update Production Config

1. **Copy your Vercel URL** from the deployment (e.g., `https://jamflow-qwen-proxy.vercel.app`)

2. **Edit** `config/config.prod.ini`:
   ```ini
   [qwen_api]
   api_key = crCiP6UYWV3vKzip8KpjE7J0ptSnBrZR3nyqlQnk
   endpoint_url = https://YOUR-ACTUAL-URL.vercel.app/v1/chat/completions
   ```
   
   Replace `YOUR-ACTUAL-URL` with your actual Vercel domain.

3. **Rebuild**:
   ```bash
   npm run build
   ```

### Step 4: Test the Vercel Proxy

Test that your proxy is working:

```bash
curl -X POST https://YOUR-VERCEL-URL.vercel.app/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer crCiP6UYWV3vKzip8KpjE7J0ptSnBrZR3nyqlQnk" \
  -d '{
    "model": "Qwen/Qwen3-32B",
    "messages": [{"role": "user", "content": "Hello"}],
    "max_tokens": 50
  }'
```

Expected response: JSON with `choices` array containing the AI response.

### Step 5: Republish Figma Plugin

1. **Open Figma/FigJam**
2. **Go to**: Plugins → Development → Your Plugin
3. **Click**: "Publish new version" or "Update"
4. **Upload**: The `dist/` folder or manifest
5. **Test**: Run the plugin in a published FigJam file

### Step 6: Verify Production Works

1. Open your **published plugin** in FigJam
2. Open browser DevTools (F12)
3. Generate a diagram
4. Check Console:
   - ✅ Should see: `ConfigLoader: Parsing config.prod.ini...`
   - ✅ Should see: Requests to `https://YOUR-VERCEL-URL.vercel.app`
   - ❌ Should NOT see: localhost requests or CSP errors

## 🔧 Troubleshooting

### Issue: "Refused to connect" still appears

**Check**:
1. Config file has correct Vercel URL
2. Plugin was rebuilt after updating config
3. Figma plugin was republished with new build
4. You're testing in a **published** plugin, not development

### Issue: Vercel deployment fails

**Check Vercel logs**:
1. Go to your project on Vercel
2. Click "Deployments"
3. Click latest deployment
4. Check build/runtime logs

### Issue: Proxy returns 500 error

**Check**:
1. Environment variable `QWEN_API_KEY` is set in Vercel
2. ION AWS endpoint is accessible from internet
3. Vercel logs show the actual error

### Issue: Development mode broken

Don't worry! Development still works:
- Development uses `config.dev.ini` (localhost)
- Production uses `config.prod.ini` (Vercel)
- Run `npm start` for development as usual

## 📊 How Environment Detection Works

The plugin automatically detects the mode:

```typescript
// In ConfigLoaderService.ts
const isProduction = typeof figma !== 'undefined' && figma.mode === 'default';
const configText = isProduction ? configProdText : configDevText;
```

- **Development mode** (running in Figma desktop): Uses `config.dev.ini`
- **Published mode** (plugin published): Uses `config.prod.ini`

## ✅ Checklist

Before considering deployment complete:

- [ ] Changes pushed to GitHub
- [ ] Vercel deployment successful
- [ ] Vercel proxy tested with curl
- [ ] `config.prod.ini` updated with Vercel URL
- [ ] Plugin rebuilt (`npm run build`)
- [ ] Plugin republished in Figma
- [ ] Tested in published mode (no localhost/CSP errors)
- [ ] Diagram generation works in production

## 🎯 Expected Result

When everything is working:

1. **Development**: Uses localhost, works as before
2. **Production**: Uses Vercel, no CSP errors
3. **Diagrams**: Generate successfully in both modes
4. **Console**: Shows correct config file being loaded

## 📞 Need Help?

Common fixes:
- **Git push fails**: Update GitHub token or use `gh auth login`
- **Vercel won't deploy**: Check if `vercel.json` is valid
- **CSP errors persist**: Verify config URL and rebuild
- **Still using localhost**: Check you're testing **published** plugin, not development

---

**Current Status**: ⏳ Waiting for Vercel deployment and config update
**Next Step**: Deploy to Vercel and get your production URL
