# Collaborator Setup Guide - JamFlow AI

Welcome! This guide will get you up and running with the JamFlow AI FigJam plugin in under 10 minutes.

## 🎯 Prerequisites

Before you start, make sure you have:

- [ ] **Node.js 18+** installed ([Download here](https://nodejs.org/))
- [ ] **npm** (comes with Node.js)
- [ ] **Figma Desktop App** installed ([Download here](https://www.figma.com/downloads/))
- [ ] **ION VPN access** (required for Qwen AI - contact IT if you don't have it)
- [ ] **Git** installed for cloning the repository

## 📥 Step 1: Clone and Install

```bash
# Clone the repository
git clone https://github.com/IONOscar/JamFlow-AI.git
cd JamFlow-AI

# Install dependencies
npm install
```

**Expected output:**
```
added 150 packages in 15s
```

If you see any errors, check the [Troubleshooting](#troubleshooting) section below.

## 🔧 Step 2: Build the Plugin

```bash
# Build the plugin
npm run build
```

**Expected output:**
```
✅ Created fully inlined ui.html
  dist/code.js  1.7mb ⚠️
⚡ Done in 88ms
```

The build creates:
- `dist/code.js` - Main plugin code
- `public/ui.html` - Plugin UI with inlined CSS/JS

## 🔌 Step 3: Load Plugin in Figma

1. **Open Figma Desktop** (not the browser version)

2. **Open any FigJam file** (or create a new one)

3. **Go to Menu**:
   - Mac: `Plugins` → `Development` → `Import plugin from manifest...`
   - Windows: `Plugins` → `Development` → `Import plugin from manifest...`

4. **Navigate to the project folder** and select `manifest.json`

5. **Plugin loaded!** You should now see "JamFlow AI" in your plugins list

## 🚀 Step 4: Start Development Mode

**Important:** For the plugin to work with Qwen AI, you need to:

1. **Connect to ION VPN** ✅

2. **Start the development server:**
   ```bash
   npm start
   ```

**Expected output:**
```
╔════════════════════════════════════════════════════════════════╗
║         Qwen API CORS Proxy Server - Running                  ║
╚════════════════════════════════════════════════════════════════╝

  ✅ Local proxy: http://localhost:3000/v1/chat/completions
  ➡️  Forwarding to: https://vubarsj355-vpce-0e881c3ec15437336...
  
  📋 CORS headers will be added automatically
  🔐 Make sure you are connected to ION VPN
```

**Keep this terminal running!** The proxy must be active for AI diagram generation to work.

## ✅ Step 5: Test the Plugin

1. **In FigJam**, run the plugin:
   - `Plugins` → `JamFlow AI`

2. **Upload a test document** or use the "AI Extraction" feature

3. **Generate a diagram**

4. **Check the console** (View → Show Console) for logs like:
   ```
   🎨 Layout direction: HORIZONTAL
   🔍 Detected 1 disconnected subgraph(s)
   ✅ Layout optimization complete
   ```

If you see these logs and a diagram appears, **you're all set! 🎉**

## 🛠️ Development Workflow

### Daily Development

```bash
# Always connect to VPN first!
# Then start the dev server:
npm start
```

This command:
- ✅ Configures plugin to use Qwen AI (development)
- ✅ Starts CORS proxy on port 3000
- ✅ Watches TypeScript files for changes
- ✅ Watches SCSS files for changes
- ✅ Auto-rebuilds on file changes

### Making Changes

1. **Edit files** in `src/` or `src/styles/`
2. **Save** - the plugin rebuilds automatically
3. **Reload plugin in Figma**:
   - Right-click on the plugin UI → `Reload plugin`
   - Or close and reopen the plugin

### Running Tests

```bash
npm test                 # Run all tests
npm run test:watch       # Watch mode (recommended)
npm run test:coverage    # Generate coverage report
```

## 📂 Project Structure Quick Reference

```
figma_json_diagrams/
├── src/
│   ├── code.ts                    # Main plugin entry (runs in Figma sandbox)
│   ├── core/
│   │   └── JSONParser.ts          # JSON parsing logic
│   ├── services/
│   │   ├── QwenAIService.ts       # Qwen AI integration (development)
│   │   ├── GeminiAIService.ts     # Gemini AI integration (production)
│   │   └── ConfigLoaderService.ts # Config loading
│   ├── styles/                    # SCSS stylesheets
│   │   └── DiagramStyles.ts       # Diagram color schemes
│   └── ui/                        # UI components
├── public/
│   ├── ui.html                    # Plugin UI (auto-generated, don't edit!)
│   ├── ui-clean.html              # UI template (edit this instead)
│   └── ui.js                      # UI interaction logic
├── config/
│   ├── config.dev.ini             # Development config (Qwen)
│   └── config.prod.ini            # Production config (Gemini)
├── cors-proxy.js                  # Local CORS proxy for Qwen API
├── dist/                          # Build output (auto-generated)
└── manifest.json                  # Figma plugin manifest
```

### Important Files to Know

- **Edit these:**
  - `src/code.ts` - Main plugin logic
  - `public/ui-clean.html` - UI template
  - `public/ui.js` - UI interactions
  - `src/styles/` - Styling

- **Don't edit these (auto-generated):**
  - `dist/code.js` - Built plugin code
  - `public/ui.html` - Built UI (generated from ui-clean.html)

## 🔑 Environment Configuration

### Development (Qwen AI - Default)

```bash
npm run config:dev
```

Uses:
- Qwen AI via local CORS proxy
- Endpoint: `http://localhost:3000`
- **Requires:** ION VPN + proxy running

### Production (Gemini AI)

```bash
npm run config:prod
```

Uses:
- Google Gemini AI
- Endpoint: Direct to Google servers
- **Requires:** API key in config.prod.ini

## 🐛 Troubleshooting

### Issue: "npm install" fails

**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Remove node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Try again
npm install
```

### Issue: Port 3000 already in use

**Solution:**
```bash
# Find and kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use a different port (edit cors-proxy.js, line 5)
```

### Issue: "Failed to fetch" errors in plugin

**Checklist:**
- [ ] ION VPN connected? Check with: `ping vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com`
- [ ] Proxy running? Check terminal for "Proxy Server - Running"
- [ ] Port 3000 accessible? Visit: `http://localhost:3000`
- [ ] Using dev config? Run: `npm run config:dev`

### Issue: Plugin not showing in Figma

**Solutions:**
1. Make sure you're using **Figma Desktop**, not browser
2. Check if manifest.json exists in project root
3. Try reimporting: `Plugins` → `Development` → `Import plugin from manifest...`
4. Restart Figma Desktop

### Issue: Diagrams appear off-screen or overlapping

**Solution:**
This was fixed in the latest version. Make sure you:
```bash
git pull origin main
npm install
npm run build
```

Then reload the plugin in Figma.

### Issue: Build errors with TypeScript

**Solution:**
```bash
# Check Node version (should be 18+)
node --version

# Update TypeScript
npm install -D typescript@latest

# Rebuild
npm run build
```

### Issue: Proxy won't start (corporate firewall)

**Solution:**
```bash
# If you see certificate errors, try:
export NODE_TLS_REJECT_UNAUTHORIZED=0
npm start
```

**Note:** Only use this in development, never in production!

## 📚 Additional Resources

- **Full Documentation:** See project `/docs` folder
- **API Specs:** `API_SPECIFICATIONS.md`
- **Architecture:** `TECH_ARCHITECTURE.md`
- **Layout Guide:** `LAYOUT_OPTIMIZATION.md`
- **Visual Guide:** `LAYOUT_VISUAL_GUIDE.md`

## 🤝 Getting Help

If you're stuck:

1. **Check the console** (View → Show Console in Figma)
2. **Check terminal logs** where `npm start` is running
3. **Check debug.log** in project root
4. **Ask the team** on Slack (#jamflow-ai channel)
5. **Create an issue** on GitHub

## 🎉 Quick Start Checklist

Before you start developing, verify:

- [ ] Node.js 18+ installed: `node --version`
- [ ] Dependencies installed: `npm install` completed
- [ ] Plugin built: `npm run build` successful
- [ ] Plugin loaded in Figma Desktop
- [ ] ION VPN connected
- [ ] Dev server running: `npm start`
- [ ] Test diagram generated successfully

**All checked?** You're ready to build amazing diagrams! 🚀

## 📝 Common Commands Reference

```bash
# Setup
npm install              # Install dependencies
npm run build            # Build plugin

# Development
npm start                # Start dev server (VPN required)
npm run dev              # Build + watch (without proxy)
npm run config:dev       # Switch to Qwen AI
npm run config:prod      # Switch to Gemini AI

# Testing
npm test                 # Run tests
npm run test:watch       # Watch mode
npm run test:coverage    # Coverage report

# Building
npm run build            # Production build
npm run build:watch      # Watch mode (no proxy)
npm run styles           # Compile Sass
npm run styles:watch     # Watch Sass files

# Cleanup
npm run clean            # Remove build artifacts
rm -rf node_modules      # Full cleanup (then npm install)
```

## 🔐 Security Notes

- **Never commit API keys** to git
- **Don't share VPN credentials**
- **Config files are gitignored** - keep them private
- **Use environment variables** for sensitive data in production

## ✨ Tips for Success

1. **Always run `npm start`** before working (needs VPN)
2. **Check console logs** when debugging - they're very detailed
3. **Use watch mode** (`npm start`) to avoid manual rebuilds
4. **Test with real documents** - sample JSON files are in `/examples`
5. **Read the layout guides** before modifying diagram algorithms

---

**Questions?** Reach out to the team or check the docs folder!

Happy diagramming! 🎨✨
