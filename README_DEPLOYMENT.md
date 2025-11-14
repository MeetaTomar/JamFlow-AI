# FigJam JSON Diagram Builder - GitHub Deployment

## ✅ Yes! Safe to Deploy Everything to Private GitHub

Your private repo can safely include:
- ✅ API keys in `config/*.ini`
- ✅ CORS proxy code
- ✅ All source files
- ✅ Build configurations

**Important:** Keep the repo **private** - never make it public with API keys!

---

## Quick Answer: Three Deployment Options

### 🏠 Option 1: GitHub Only (Internal Team Use)
```bash
git push origin main
# Team members: git clone → npm start
```
**Result:** Local development setup for ION team

### ☁️ Option 2: GitHub + Vercel (Self-Sufficient with Qwen)
```bash
vercel deploy --prod  # Deploy proxy to cloud
npm run build:prod    # Build plugin with cloud proxy
```
**Result:** Self-sufficient plugin using ION's Qwen model ✅

### 🚀 Option 3: GitHub + Gemini (Easiest - Current Setup)
```bash
npm run build:prod  # Already configured!
```
**Result:** Self-sufficient plugin using Google Gemini ✅

---

## Current Configuration

### Development (Your Machine)
```bash
npm start
```
- Uses **Qwen** via local proxy
- Auto-rebuilds on changes
- Requires ION VPN

### Production (Published Plugin)
```bash
npm run build:prod
```
- Uses **Gemini** (no proxy needed)
- 100% self-sufficient ✅
- Works everywhere

---

## Detailed Guides

- **[QUICKSTART.md](./QUICKSTART.md)** - Commands & workflow
- **[GITHUB_DEPLOYMENT.md](./GITHUB_DEPLOYMENT.md)** - Full deployment guide
- **[PRODUCTION_DEPLOYMENT.md](./PRODUCTION_DEPLOYMENT.md)** - All production options
- **[QWEN_SETUP.md](./QWEN_SETUP.md)** - Qwen configuration details

---

## Repository Setup

### 1. Push to GitHub (Private)
```bash
git remote add origin https://github.com/ION/figma_json_diagrams.git
git branch -M main
git push -u origin main
```

### 2. Choose Your Production Strategy

#### A. Use Gemini (Recommended - No Setup)
Already configured! Just run:
```bash
npm run build:prod
```

Upload `dist/code.js` to Figma Community.

#### B. Deploy Proxy to Vercel (Use Qwen)
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel deploy --prod

# Update config/config.prod.ini with your Vercel URL
# endpoint_url = https://your-proxy.vercel.app/v1/chat/completions

# Build
npm run build:prod
```

---

## For Team Members

### First-Time Setup
```bash
# 1. Clone private repo
git clone <your-repo-url>
cd figma_json_diagrams

# 2. Install dependencies
npm install

# 3. Start development environment
npm start

# 4. In Figma:
# Plugins → Development → Import plugin from manifest
# Select manifest.json from this repo
```

### Daily Workflow
```bash
# Start development
npm start

# Make changes → Auto-rebuilds
# Test in Figma
# Commit when done
```

---

## Security

### ✅ Safe in Private Repo:
- `config/config.ini` (API keys)
- `config/config.dev.ini`
- `config/config.prod.ini`
- `cors-proxy.js`
- All source code

### ⚠️ If You Ever Make Repo Public:
1. **Move API keys to environment variables**
2. **Use `.env` files (gitignored)**
3. **Remove keys from git history**

---

## Files Included

```
.github/workflows/deploy.yml  # CI/CD automation
config/
  ├── config.ini              # Active (auto-generated)
  ├── config.dev.ini          # Dev template (Qwen)
  └── config.prod.ini         # Prod template (Gemini)
vercel/
  └── cors-proxy-serverless.js  # Cloud proxy
cors-proxy.js                 # Local proxy
GITHUB_DEPLOYMENT.md          # Full guide
QUICKSTART.md                 # Quick reference
```

---

## CI/CD (Optional)

Included GitHub Action builds plugin on every push:

```yaml
# .github/workflows/deploy.yml
# Runs on: push to main, manual trigger
# Does: Build plugin, create releases
```

Create releases:
```bash
git tag v1.0.0
git push origin v1.0.0
# Auto-creates GitHub release with dist/code.js
```

---

## Summary

### Your Repo Can Include Everything! ✅

**Why it's safe:**
- Private repository
- API keys only visible to collaborators
- No public exposure

**Best practices:**
1. Keep repo private ✅
2. Use Vercel for cloud proxy (optional)
3. Use Gemini for easiest self-sufficient plugin ✅
4. Document clearly for team members

**Current setup is production-ready:**
```bash
npm run build:prod  # → Self-sufficient plugin with Gemini
```

You're all set! 🎉
