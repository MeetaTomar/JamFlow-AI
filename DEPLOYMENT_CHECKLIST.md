# GitHub Deployment Checklist

## ✅ Pre-Deployment Checklist

### Repository Setup
- [ ] Repository is **private** ✅
- [ ] `.gitignore` configured (already done)
- [ ] GitHub Actions workflow added (optional)
- [ ] Team members have access

### Configuration Files
- [ ] `config/config.dev.ini` - Qwen setup ✅
- [ ] `config/config.prod.ini` - Gemini setup ✅
- [ ] API keys present (safe in private repo) ✅
- [ ] Both configs tested

### Documentation
- [ ] README_DEPLOYMENT.md ✅
- [ ] GITHUB_DEPLOYMENT.md ✅
- [ ] QUICKSTART.md ✅
- [ ] PRODUCTION_DEPLOYMENT.md ✅
- [ ] QWEN_SETUP.md ✅

---

## 🚀 Deployment Steps

### Step 1: Push to GitHub
```bash
# Initialize git (if not already)
git init
git add .
git commit -m "Initial commit: Figma diagram builder plugin"

# Add remote
git remote add origin <your-private-repo-url>

# Push
git branch -M main
git push -u origin main
```

### Step 2: Verify Build
```bash
# Test development build
npm run config:dev
npm run build

# Test production build  
npm run config:prod
npm run build

# Both should complete without errors
```

### Step 3: Choose Production Option

#### Option A: Use Gemini (Current Setup - Easiest)
```bash
npm run build:prod
# Upload dist/code.js to Figma
# ✅ Done! Self-sufficient plugin
```

#### Option B: Deploy Proxy to Vercel (Use Qwen)
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy proxy
vercel deploy --prod

# Note your URL (e.g., https://yourname-proxy.vercel.app)

# Update config/config.prod.ini:
# endpoint_url = https://yourname-proxy.vercel.app/v1/chat/completions

# Build
npm run build:prod

# Upload dist/code.js to Figma
# ✅ Done! Self-sufficient with Qwen
```

---

## ✅ Post-Deployment Verification

### Test Development Setup
```bash
npm start
# Should show:
# - [0] Build watcher running
# - [1] Styles watcher running  
# - [2] Proxy on port 3000
```

### Test Production Build
```bash
npm run build:prod
# Should show:
# - Copied config.prod.ini → config.ini
# - Built dist/code.js
# - No errors
```

### Verify Config
```bash
# Development uses Qwen
grep "provider" config/config.dev.ini
# Should show: provider = qwen

# Production uses Gemini
grep "provider" config/config.prod.ini  
# Should show: provider = gemini
```

---

## 🔒 Security Checklist

### Private Repository
- [ ] Repository visibility is **Private** ✅
- [ ] Only ION team members have access
- [ ] Branch protection enabled (optional)

### API Keys
- [ ] Qwen API key in config (safe - private repo) ✅
- [ ] Gemini API key in config (safe - private repo) ✅
- [ ] Keys NOT in `.env` files (would be gitignored)
- [ ] Keys NOT in public commits

### Vercel (if using)
- [ ] API key set as environment variable
- [ ] Vercel dashboard shows deployment
- [ ] Proxy endpoint responding

---

## 👥 Team Member Onboarding

### Share This With New Team Members:

1. **Clone the repository:**
   ```bash
   git clone <your-private-repo-url>
   cd figma_json_diagrams
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development:**
   ```bash
   npm start
   ```

4. **Load plugin in Figma:**
   - Open Figma
   - Plugins → Development → Import plugin from manifest
   - Select `manifest.json` from the repo

5. **Make changes:**
   - Edit code → Auto-rebuilds
   - Reload plugin in Figma to see changes

---

## 📦 Distribution Options

### Option 1: Figma Community (Public)
```bash
# Build production version
npm run build:prod

# In Figma:
# Plugins → Development → Publish new plugin
# Upload dist/code.js
# Submit for review
```

### Option 2: Private Distribution (ION Only)
```bash
# Share via:
# - GitHub releases
# - Internal package manager
# - Direct file sharing

# Users: Import from manifest.json
```

### Option 3: GitHub Releases (Automated)
```bash
# Create a tag
git tag v1.0.0
git push origin v1.0.0

# GitHub Actions auto-creates release with dist/code.js
```

---

## 🐛 Troubleshooting

### Build Fails
```bash
# Clear and rebuild
rm -rf node_modules dist
npm install
npm run build
```

### Wrong AI Provider
```bash
# Check current config
cat config/config.ini | grep provider

# Switch to dev (Qwen)
npm run config:dev

# Switch to prod (Gemini)  
npm run config:prod
```

### Proxy Not Starting
```bash
# Check if port 3000 is in use
lsof -ti:3000

# Kill existing process
lsof -ti:3000 | xargs kill -9

# Restart
npm start
```

---

## ✅ Final Checklist

Before publishing:
- [ ] All tests pass
- [ ] Documentation complete
- [ ] README updated
- [ ] Version number bumped
- [ ] Changelog updated
- [ ] Production build tested
- [ ] Plugin tested in Figma
- [ ] Team members can clone and run

---

## 🎉 You're Ready!

Your repository includes:
- ✅ Complete source code
- ✅ Development config (Qwen + local proxy)
- ✅ Production config (Gemini, self-sufficient)
- ✅ Optional Vercel deployment for Qwen
- ✅ Comprehensive documentation
- ✅ CI/CD automation

**Safe to push everything to your private GitHub repo!**

Next steps:
1. `git push origin main`
2. `npm run build:prod`
3. Publish to Figma Community

That's it! 🚀
