# 🔧 Fix GitHub Token Permissions - Complete Guide

## Current Issue
Your GitHub Personal Access Token doesn't have the required permissions to:
1. Create repositories
2. Push to repositories

## ✅ Solution: Create a New Token with Correct Permissions

### Step 1: Delete Old Tokens (Optional but Recommended)

1. Go to: https://github.com/settings/tokens
2. Find your old tokens
3. Click **"Delete"** to remove them

### Step 2: Create New Token with FULL Permissions

1. Go to: https://github.com/settings/tokens
2. Click **"Generate new token"** → **"Generate new token (classic)"**

3. **Token Settings:**
   - **Name:** `JamFlow AI - Full Access`
   - **Expiration:** `90 days` (or `No expiration` for simplicity)

4. **Select ALL These Scopes:** ✅
   ```
   ✅ repo (Full control of private repositories)
      ✅ repo:status
      ✅ repo_deployment
      ✅ public_repo
      ✅ repo:invite
      ✅ security_events
   
   ✅ workflow (Update GitHub Action workflows)
   
   ✅ write:packages (Upload packages)
   ✅ read:packages (Download packages)
   
   ✅ delete_repo (Delete repositories - optional)
   
   ✅ admin:org (Full control of orgs - if needed)
   ✅ read:org
   ✅ write:org
   
   ✅ user (Update user data)
   ✅ read:user
   ✅ user:email
   ✅ user:follow
   
   ✅ project (Full control of projects)
   ```

5. **Most Important:** Make sure **`repo`** checkbox at the top is checked! ✅

6. Click **"Generate token"**

7. **COPY THE NEW TOKEN IMMEDIATELY** (you won't see it again!)

### Step 3: Use the New Token

Once you have the new token, run these commands:

```bash
cd "/Users/oscar.mayr/Library/CloudStorage/OneDrive-SharedLibraries-ION/UX Design Team - Design Leads - Design Leads/figma_json_diagrams"

# Replace YOUR_NEW_TOKEN with the token you just copied
git remote set-url origin https://YOUR_NEW_TOKEN@github.com/IONOscar/JamFlow-AI-.git

# Push to GitHub
git push -u origin main
```

---

## Alternative: Use GitHub Desktop (Easier!)

If the token keeps failing, use GitHub Desktop instead:

### Download and Install
1. Go to: https://desktop.github.com/
2. Download and install
3. Sign in with your GitHub account

### Publish Repository
1. Open GitHub Desktop
2. Click **File** → **Add Local Repository**
3. Navigate to:
   ```
   /Users/oscar.mayr/Library/CloudStorage/OneDrive-SharedLibraries-ION/UX Design Team - Design Leads - Design Leads/figma_json_diagrams
   ```
4. Click **"Add Repository"**
5. Click **"Publish repository"** button
6. Settings:
   - Name: `JamFlow-AI-`
   - Description: `AI-powered FigJam plugin that transforms documents into professional UX diagrams`
   - ✅ **Keep this code private**
   - Organization: Leave as personal (IONOscar)
7. Click **"Publish Repository"**

✅ Done! Your code is now on GitHub!

---

## Alternative: Use SSH Keys (Most Secure)

### Step 1: Generate SSH Key

```bash
# Generate SSH key
ssh-keygen -t ed25519 -C "your_email@ion.com"

# Press Enter to accept default location
# Enter a passphrase (recommended)

# Start ssh-agent
eval "$(ssh-agent -s)"

# Add key to ssh-agent
ssh-add ~/.ssh/id_ed25519

# Copy public key to clipboard
pbcopy < ~/.ssh/id_ed25519.pub
```

### Step 2: Add SSH Key to GitHub

1. Go to: https://github.com/settings/keys
2. Click **"New SSH key"**
3. Title: `Mac Development - JamFlow`
4. Paste your public key (already in clipboard)
5. Click **"Add SSH key"**

### Step 3: Update Remote and Push

```bash
cd "/Users/oscar.mayr/Library/CloudStorage/OneDrive-SharedLibraries-ION/UX Design Team - Design Leads - Design Leads/figma_json_diagrams"

# Change to SSH URL
git remote set-url origin git@github.com:IONOscar/JamFlow-AI-.git

# Push
git push -u origin main
```

---

## Verify Repository Exists

Before pushing, verify the repository exists on GitHub:

1. Go to: https://github.com/IONOscar/JamFlow-AI-
2. If you see **"404 - Page not found"**, the repository doesn't exist yet
3. If you see an empty repository page, it exists and is ready

### If Repository Doesn't Exist:

**Option A: Create via GitHub Web Interface**
1. Go to: https://github.com/new
2. Repository name: `JamFlow-AI-`
3. Description: `AI-powered FigJam plugin that transforms documents into professional UX diagrams`
4. ✅ **Private**
5. ❌ Do NOT initialize with README
6. ❌ Do NOT add .gitignore
7. ❌ Do NOT choose a license
8. Click **"Create repository"**

**Option B: Let GitHub Desktop Create It**
Use the GitHub Desktop method above - it will create the repository automatically.

---

## Quick Troubleshooting

### Error: "Resource not accessible by personal access token"
**Cause:** Token missing `repo` scope  
**Fix:** Create new token with ALL `repo` permissions checked

### Error: "Write access to repository not granted"
**Cause:** Token doesn't have write permissions  
**Fix:** Make sure `repo` scope is checked when creating token

### Error: "Repository not found"
**Cause:** Repository doesn't exist on GitHub  
**Fix:** Create repository via web interface or GitHub Desktop

---

## Current Status

**Your Local Repository:**
- ✅ Ready to push
- ✅ 84 files committed
- ✅ Commit ID: `34ea9c6`
- ✅ node_modules excluded
- ✅ dist/ excluded

**What's Needed:**
- ⏳ GitHub repository with correct permissions
- ⏳ Valid authentication (token with `repo` scope OR SSH key OR GitHub Desktop)

---

## 🎯 Recommended Path Forward

**EASIEST: Use GitHub Desktop** (5 minutes)
1. Download GitHub Desktop
2. Sign in
3. Add local repository
4. Click "Publish repository"
5. ✅ Done!

**OR**

**Create Token with Full Permissions** (10 minutes)
1. Go to https://github.com/settings/tokens
2. Generate new token with ALL `repo` scopes checked
3. Copy token
4. Run: `git remote set-url origin https://TOKEN@github.com/IONOscar/JamFlow-AI-.git`
5. Run: `git push -u origin main`

---

**Once you choose a method and complete it, your deployment will be done!** 🚀

Let me know which method you'd like to use and I can provide more specific help!
