# JamFlow AI# FigJam JSON Diagram Builder



**AI-powered FigJam plugin that transforms documents into professional UX diagrams**A FigJam plugin for creating UX diagrams from JSON files with bidirectional conversion capabilities.



JamFlow AI is an intelligent FigJam plugin designed for UX designers and product teams. Upload your JSON documents, PRDs, or workflow descriptions, and let AI automatically generate beautiful, structured diagrams including user flows, wireframes, user journey maps, and sitemaps.## 🚀 Quick Start



## ✨ Features### Prerequisites



- **🤖 AI-Powered Analysis**: Leverages Qwen AI to intelligently parse documents and extract workflow information- Node.js 18+ and npm

- **📊 Multiple Diagram Types**: - Figma Desktop App

  - User Flows

  - Wireframes  ### Installation

  - User Journey Maps

  - Sitemaps1. Install dependencies:

  - Custom Combine Diagrams```bash

- **🎨 Smart Layout**: Auto-generated diagrams with configurable horizontal/vertical/auto layoutsnpm install

- **📝 Document Upload**: Support for JSON, TXT, and other text-based formats```

- **⚡ Real-time Generation**: Create complex diagrams in seconds

- **🎯 FigJam Native**: Seamlessly integrates with FigJam's collaborative workspace2. Build the plugin:

```bash

## 🚀 Quick Startnpm run build

```

### Prerequisites

3. Load in Figma Desktop:

- Node.js 16+ and npm   - Open Figma Desktop

- Access to ION VPN (for Qwen AI endpoints)   - Go to Plugins → Development → Import plugin from manifest

- Figma Desktop App   - Select the `manifest.json` file from this project



### Installation### Development



```bashStart development mode with watch:

# Clone the repository```bash

git clone <your-repo-url>npm run dev

cd figma_json_diagrams```



# Install dependenciesThis will watch both TypeScript and SCSS files for changes and rebuild automatically.

npm install

## 📁 Project Structure

# Start development mode

npm start```

```figma_json_diagrams/

├── src/

This will:│   ├── core/              # Core services (JSONParser, StorageService, etc.)

- Configure the plugin to use Qwen AI│   ├── templates/         # Template implementations

- Start the CORS proxy on port 3000│   ├── ui/                # UI components

- Watch for file changes and auto-rebuild│   ├── types/             # TypeScript type definitions

│   ├── styles/            # SCSS stylesheets

### Load Plugin in Figma│   └── code.ts            # Main plugin entry point

├── public/

1. Open Figma Desktop App│   ├── ui.html            # Plugin UI

2. Go to **Plugins** → **Development** → **Import plugin from manifest**│   └── ui.js              # UI interaction logic

3. Navigate to this repository and select `manifest.json`├── tests/                 # Jest tests

4. The plugin will appear in your FigJam file under **Plugins** → **JamFlow AI**├── dist/                  # Compiled output

└── manifest.json          # Figma plugin manifest

## 📖 Usage```



1. **Open the plugin** in a FigJam file## 🎨 Features

2. **Upload a document** (JSON recommended) containing your workflow or user journey

3. **Select diagram type** (User Flow, Wireframe, etc.)### UX Templates (8 Types)

4. **Configure layout** (Horizontal, Vertical, or Auto)

5. **Click "Generate Diagram"**1. **User Flow Diagram** - User journey mapping with decision points

6. **AI analyzes** your document and creates a structured diagram2. **Task Flow** - Sequential task analysis

3. **Information Architecture** - Hierarchical content structure

### Example Input (JSON)4. **Service Blueprint** - Multi-lane service design

5. **Experience Map** - Journey with emotions and touchpoints

```json6. **Wireflow** - Screen flows with wireframes

{7. **Ecosystem Map** - Platform and stakeholder relationships

  "steps": [8. **Mental Model** - User mental model mapping

    {"id": 1, "action": "User opens app", "screen": "Home"},

    {"id": 2, "action": "Taps login button", "screen": "Login"},### Capabilities

    {"id": 3, "action": "Enters credentials", "screen": "Login Form"},

    {"id": 4, "action": "Successful login", "screen": "Dashboard"}- ✅ Upload JSON files (drag & drop or browse)

  ]- ✅ Auto-detect appropriate UX template

}- ✅ Generate diagrams with smart layouts

```- ✅ Customize colors, shapes, layouts

- ✅ Export to JSON, YAML, XML, CSV, Markdown

## 🛠️ Development- ✅ Material Design 3 UI

- ✅ Client-side processing (no server required)

### Available Scripts

## 🛠 Development Commands

```bash

# Development mode (Qwen AI + local proxy)```bash

npm start# Development

npm run dev              # Watch mode (TypeScript + Sass)

# Build for production (Gemini AI - self-sufficient)npm run build            # Production build

npm run build:prodnpm run build:watch      # Watch TypeScript only



# Switch to development config# Styles

npm run config:devnpm run styles           # Compile Sass once

npm run styles:watch     # Watch Sass files

# Switch to production config  

npm run config:prod# Testing

npm test                 # Run tests

# Watch mode (build only)npm run test:watch       # Watch mode for tests

npm run build:watchnpm run test:coverage    # Generate coverage report



# Styles watch# Code Quality

npm run styles:watchnpm run lint             # Run ESLint

```npm run format           # Format with Prettier



### Project Structure# Packaging

npm run package          # Create distributable .zip

```npm run clean            # Remove build artifacts

figma_json_diagrams/```

├── src/

│   ├── code.ts              # Main plugin code## 📦 Build Output

│   ├── services/            # AI service integrations

│   │   ├── QwenAIService.tsThe build process creates:

│   │   └── GeminiAIService.ts- `dist/code.js` - Main plugin code (runs in Figma sandbox)

│   └── styles/              # SCSS styles- `public/ui.css` - Compiled styles from SCSS

├── public/- Source maps for debugging

│   ├── ui.html              # Plugin UI (auto-generated)

│   └── ui-clean.html        # UI template## 🧪 Testing

├── config/

│   ├── config.dev.ini       # Development config (Qwen)Tests are written with Jest and located in the `tests/` directory. Target coverage: 90%+

│   └── config.prod.ini      # Production config (Gemini)

├── dist/```bash

│   └── code.js              # Compiled plugin codenpm test                 # Run all tests

└── cors-proxy.js            # Local CORS proxy for developmentnpm run test:watch       # Interactive watch mode

```npm run test:coverage    # Coverage report

```

## 🔧 Configuration

## 📚 Documentation

### AI Provider Setup

Comprehensive documentation available in project root:

The plugin supports two AI providers:

- `PRD_FigJam_JSON_Diagram_Plugin.md` - Product requirements

**Qwen AI (Development - Default)**- `TECH_ARCHITECTURE.md` - System architecture

- Requires ION VPN connection- `API_SPECIFICATIONS.md` - TypeScript interfaces

- Uses local CORS proxy (port 3000)- `DATA_SCHEMAS.md` - Template JSON schemas

- Configuration in `config/config.dev.ini`- `PHASE1_IMPLEMENTATION.md` - 8-week implementation guide

- `DEVELOPMENT_SETUP.md` - Development environment setup

**Gemini AI (Production)**

- Self-sufficient, no proxy needed## 🎨 Design System

- Works anywhere

- Configuration in `config/config.prod.ini`Material Design 3 with custom color palette:



### Environment Variables- **Navy** (#1A237E) - Primary

- **Red** (#D32F2F) - Accent/Error

The plugin uses INI configuration files. To switch providers:- **Light Blue** (#03A9F4) - Secondary

- **White** (#FFFFFF) - Background

```bash

# Use Qwen (development)Typography: Roboto

npm run config:dev

## 🔒 Privacy

# Use Gemini (production)

npm run config:prodAll processing happens client-side. No data is sent to external servers.

```

## 📄 License

## 📦 Deployment

Private project - not for redistribution

### For ION Team (Internal Use)

## 🚧 Development Status

Since this is a **private repository**, all team members can clone and run:

**Current Phase:** Week 1 - Foundation Setup ✅

```bash

git clone <repo-url>- [x] Project structure

cd figma_json_diagrams- [x] Build configuration

npm install- [x] TypeScript types

npm start- [x] UI foundation

```- [ ] JSONParser implementation

- [ ] StorageService implementation

### Building for Distribution- [ ] Template system

- [ ] Diagram generation

```bash- [ ] Export functionality

# Create production build

npm run build:prodSee `PHASE1_IMPLEMENTATION.md` for complete roadmap.



# The compiled plugin is in: dist/code.js---

```

**Version:** 1.0.0  

## 🔒 Security**Author:** UX Design Team  

**Last Updated:** November 2024

- ✅ **Private Repository**: All API keys and configurations are safe
- ✅ **No Public Exposure**: Plugin is for internal ION team use
- ✅ **VPN Required**: Qwen AI endpoints accessible only via ION VPN

## 🤝 Contributing

### Team Workflow

1. **Create a feature branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make changes and test**:
   ```bash
   npm start
   # Test in Figma
   ```

3. **Commit and push**:
   ```bash
   git add .
   git commit -m "Description of changes"
   git push origin feature/your-feature-name
   ```

4. **Create Pull Request** for team review

### Code Guidelines

- Follow existing TypeScript patterns
- Update documentation for new features
- Test with both Qwen and Gemini providers
- Ensure UI remains accessible and responsive

## 📚 Documentation

Detailed guides available in the repository:

- **[QUICKSTART.md](./QUICKSTART.md)** - Command reference and daily workflows
- **[QWEN_SETUP.md](./QWEN_SETUP.md)** - Qwen AI configuration details
- **[GITHUB_DEPLOYMENT.md](./GITHUB_DEPLOYMENT.md)** - GitHub deployment guide
- **[DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)** - Complete deployment checklist

## 🐛 Troubleshooting

### Proxy Not Starting

```bash
# Check if port 3000 is in use
lsof -ti:3000

# Kill existing process
lsof -ti:3000 | xargs kill -9

# Restart
npm start
```

### Build Errors

```bash
# Clean rebuild
rm -rf node_modules dist
npm install
npm run build
```

### Wrong AI Provider

```bash
# Check current config
cat config/config.ini | grep provider

# Switch to development (Qwen)
npm run config:dev

# Switch to production (Gemini)
npm run config:prod
```

### Plugin Not Loading

1. Ensure Figma Desktop App is running (not browser)
2. Check that `manifest.json` exists in root
3. Verify `dist/code.js` was built successfully
4. Try reloading: **Plugins** → **Development** → **Reload**

## 📄 License

Copyright (c) 2025 ION - UX Design Team. All Rights Reserved.

This software is proprietary and confidential. For internal ION use only.

See [LICENSE](./LICENSE) file for complete terms and conditions.

## 👥 Team

UX Design Team - ION

## 🙏 Acknowledgments

- Powered by [Qwen AI](https://github.com/QwenLM/Qwen) 
- Google Gemini API for production fallback
- Built with TypeScript and esbuild

---

**Need Help?** Check the documentation or reach out to the UX Design Team.

## Plugin Link: 
- https://www.figma.com/community/plugin/1572334267152336800
