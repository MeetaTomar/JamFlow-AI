# GitHub Deployment Guide

## Yes! You Can Deploy Everything to Private GitHub Repo ✅

Since your repo is **private**, it's safe to include:
- ✅ `config/config.ini` (with API keys)
- ✅ `cors-proxy.js` (with endpoints)
- ✅ All source code
- ✅ Build artifacts

**Important:** Never make the repo public with API keys in it!

---

## Deployment Options

### Option 1: GitHub Only (Simple - For Internal Distribution)

**Best for:** ION team members only

1. **Push everything to GitHub:**
   ```bash
   git add .
   git commit -m "Add Figma diagram plugin"
   git push origin main
   ```

2. **Team members clone and use:**
   ```bash
   git clone <your-private-repo>
   cd figma_json_diagrams
   npm install
   npm start  # Starts local proxy
   ```

3. **Load plugin in Figma:**
   - Figma → Plugins → Development → Import plugin from manifest
   - Select `manifest.json`

**Pros:**
- ✅ Simple setup
- ✅ API keys safe in private repo
- ✅ Team has full access

**Cons:**
- ⚠️ Each user needs to run `npm start`
- ⚠️ Requires Node.js installed
- ⚠️ Not self-sufficient

---

### Option 2: GitHub + Vercel (Self-Sufficient - Recommended)

**Best for:** Published plugin that works everywhere

#### Step 1: Push to GitHub
```bash
git add .
git commit -m "Add Figma plugin with Vercel proxy"
git push origin main
```

#### Step 2: Deploy Proxy to Vercel

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel:**
   ```bash
   vercel login
   ```

3. **Deploy:**
   ```bash
   vercel deploy --prod
   ```

4. **Get your URL** (e.g., `https://ion-figma-proxy.vercel.app`)

#### Step 3: Update Production Config

Edit `config/config.prod.ini`:
```ini
[api]
provider = qwen  # Use Qwen instead of Gemini!

[qwen_api]
api_key = crCiP6UYWV3vKzip8KpjE7J0ptSnBrZR3nyqlQnk
endpoint_url = https://ion-figma-proxy.vercel.app/v1/chat/completions
model_name = Qwen/Qwen3-32B
max_tokens = 16384
```

#### Step 4: Build and Publish
```bash
npm run build:prod
```

Now your plugin is **100% self-sufficient** with Qwen! ✅

**Pros:**
- ✅ Self-sufficient plugin
- ✅ Uses Qwen (ION's model)
- ✅ No local proxy needed
- ✅ Works for all users
- ✅ Free Vercel tier

**Cons:**
- ⚠️ Requires Vercel account
- ⚠️ Proxy needs to be deployed

---

### Option 3: GitHub + Gemini (Easiest Self-Sufficient)

**Current setup - No deployment needed!**

1. **Push to GitHub:**
   ```bash
   git add .
   git commit -m "Add self-sufficient Figma plugin"
   git push origin main
   ```

2. **Build for production:**
   ```bash
   npm run build:prod  # Uses Gemini automatically
   ```

3. **Publish plugin:**
   - Upload `dist/code.js` to Figma
   - Users can install and use immediately ✅

**Pros:**
- ✅ Simplest option
- ✅ 100% self-sufficient
- ✅ No infrastructure needed
- ✅ Free Google API

**Cons:**
- ⚠️ Uses Gemini instead of Qwen
- ⚠️ External dependency (Google)

---

## Recommended Setup

### For Your Workflow:

**Development (You):**
```bash
git clone <repo>
npm install
npm start  # Uses Qwen with local proxy
```

**Production (Published Plugin):**

**Option A - With Qwen (needs Vercel):**
```bash
# 1. Deploy proxy once
vercel deploy --prod

# 2. Update config.prod.ini with Vercel URL

# 3. Build
npm run build:prod

# 4. Publish to Figma
```

**Option B - With Gemini (no deployment):**
```bash
# Already configured!
npm run build:prod
# Upload dist/code.js to Figma
```

---

## GitHub Repo Structure

```
figma_json_diagrams/
├── .github/
│   └── workflows/
│       └── deploy.yml        # Auto-build on push
├── config/
│   ├── config.ini            # Active (auto-generated)
│   ├── config.dev.ini        # Development template
│   └── config.prod.ini       # Production template
├── vercel/
│   └── cors-proxy-serverless.js  # Serverless function
├── vercel.json               # Vercel config
├── cors-proxy.js             # Local dev proxy
├── src/                      # Source code
├── dist/                     # Built plugin (gitignored)
├── manifest.json             # Figma manifest
├── package.json              # Dependencies & scripts
├── QUICKSTART.md            # Quick reference
├── PRODUCTION_DEPLOYMENT.md # Deployment guide
└── README.md                # Main docs
```

---

## Security Checklist

### ✅ Safe to Commit (Private Repo):
- `config/*.ini` (with API keys)
- `cors-proxy.js` (with endpoints)
- `vercel/cors-proxy-serverless.js`
- All source code

### ⚠️ Never Commit:
- `.env` files (if used)
- `node_modules/`
- `dist/` (build artifacts)
- Personal tokens

### 🔒 Repository Settings:
1. **Keep repo private** ✅
2. **Limit collaborators** to ION team
3. **Enable branch protection** on main
4. **Require code reviews** (optional)

---

## Vercel Deployment Details

### Environment Variables in Vercel:

Instead of hardcoding the API key, you can use Vercel environment variables:

1. In Vercel dashboard → Settings → Environment Variables
2. Add: `QWEN_API_KEY` = `crCiP6UYWV3vKzip8KpjE7J0ptSnBrZR3nyqlQnk`

3. Update `vercel/cors-proxy-serverless.js` (already configured):
   ```javascript
   const API_KEY = process.env.QWEN_API_KEY || 'fallback-key';
   ```

This keeps the key out of code while still in version control!

---

## Collaboration Workflow

### Team Member Setup:
```bash
# 1. Clone private repo
git clone https://github.com/ION/figma_json_diagrams.git

# 2. Install dependencies
cd figma_json_diagrams
npm install

# 3. Start development
npm start

# 4. Load plugin in Figma
# Plugins → Development → Import from manifest
```

### Making Changes:
```bash
# 1. Create feature branch
git checkout -b feature/new-diagram-type

# 2. Make changes & test
npm start

# 3. Commit & push
git add .
git commit -m "Add new diagram type"
git push origin feature/new-diagram-type

# 4. Create Pull Request
# Review → Merge → Auto-deploys via GitHub Actions
```

---

## CI/CD with GitHub Actions

The included workflow (`.github/workflows/deploy.yml`) will:
- ✅ Build plugin on every push
- ✅ Run tests (if added)
- ✅ Create releases on tags

### Create a release:
```bash
git tag v1.0.0
git push origin v1.0.0
```

GitHub Actions will:
1. Build the plugin
2. Create a GitHub release
3. Attach `dist/code.js` to the release

---

## FAQ

**Q: Can I push API keys to private GitHub?**
A: Yes! Private repos are secure. Keys are only visible to collaborators.

**Q: What if I want to open-source it later?**
A: Use environment variables in Vercel and `.env` files locally. Don't commit keys.

**Q: Do users need GitHub access?**
A: No! Published Figma plugins are distributed through Figma Community.

**Q: Can I use GitHub Packages to distribute?**
A: Yes, but Figma Community is easier for users.

**Q: Is Vercel free?**
A: Yes, free tier includes: 100GB bandwidth/month, unlimited deployments.

---

## Summary

### ✅ You Can Deploy Everything to Private GitHub

**Current State:**
- Private repo ✅
- API keys safe ✅
- Team has access ✅

**Best Production Option:**
1. Keep using GitHub for code
2. Deploy proxy to Vercel (one-time, free)
3. Update `config.prod.ini` with Vercel URL
4. Build with `npm run build:prod`
5. Publish self-sufficient plugin with Qwen ✅

**Simplest Production Option:**
- Already done! Use Gemini (current `build:prod` setup)
- No deployment needed
- Works everywhere

**Recommendation:** Start with Gemini for ease, migrate to Vercel+Qwen later if needed.
