# GitHub Repository Setup

## Repository Name
```
jamflow-ai
```

## Short Description
```
AI-powered FigJam plugin that transforms documents into professional UX diagrams
```

## Long Description (for GitHub repo)
```
JamFlow AI is an intelligent FigJam plugin designed for UX designers and product teams. Upload your JSON documents, PRDs, or workflow descriptions, and let AI automatically generate beautiful, structured diagrams including user flows, wireframes, user journey maps, and sitemaps.

Features:
- 🤖 AI-powered document analysis (Qwen/Gemini)
- 📊 Multiple diagram types (User Flows, Wireframes, Journey Maps, Sitemaps)
- 🎨 Smart auto-layout (horizontal/vertical/auto)
- ⚡ Real-time generation
- 🎯 Native FigJam integration

Built with TypeScript, powered by advanced AI, designed for seamless UX workflow automation.
```

## Topics/Tags
```
figma-plugin
figjam
ux-design
ai
diagrams
workflow
user-flows
wireframes
typescript
design-tools
automation
qwen
gemini
ux-tools
product-design
```

## Repository Settings

### Visibility
- [x] **Private** ✅ (Safe to include API keys)

### Features
- [x] Issues
- [x] Pull Requests  
- [ ] Discussions (optional)
- [ ] Projects (optional)
- [ ] Wiki (optional - we have markdown docs)

### Branch Protection (Recommended)
- **main** branch:
  - Require pull request reviews (1 approver)
  - Require status checks to pass
  - Include administrators

## .gitignore (Already Configured)
```
node_modules/
dist/
.DS_Store
*.log
.vscode/
.idea/
coverage/
*.zip
.env

# Auto-generated files
public/ui.html
public/ui.css.map
```

## License
```
Private/Internal Use Only - All Rights Reserved
(For internal ION team use)
```

## Quick Setup Commands

After creating the GitHub repo:

```bash
# Initialize git (if not already done)
git init
git add .
git commit -m "Initial commit: JamFlow AI - FigJam diagram builder"

# Add remote
git remote add origin git@github.com:ION-ORG/jamflow-ai.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Team Access

Add ION UX Design Team members with appropriate permissions:
- **Admin**: Team leads
- **Write**: All UX team members
- **Read**: Stakeholders (view only)

---

**Repository is ready for GitHub!** 🚀

Use the descriptions above when creating your private repository.
