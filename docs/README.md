# FigJam JSON Diagram Builder

A FigJam plugin for creating UX diagrams from JSON files with bidirectional conversion capabilities.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Figma Desktop App

### Installation

1. Install dependencies:
```bash
npm install
```

2. Build the plugin:
```bash
npm run build
```

3. Load in Figma Desktop:
   - Open Figma Desktop
   - Go to Plugins → Development → Import plugin from manifest
   - Select the `manifest.json` file from this project

### Development

Start development mode with watch:
```bash
npm run dev
```

This will watch both TypeScript and SCSS files for changes and rebuild automatically.

## 📁 Project Structure

```
figma_json_diagrams/
├── src/
│   ├── core/              # Core services (JSONParser, StorageService, etc.)
│   ├── templates/         # Template implementations
│   ├── ui/                # UI components
│   ├── types/             # TypeScript type definitions
│   ├── styles/            # SCSS stylesheets
│   └── code.ts            # Main plugin entry point
├── public/
│   ├── ui.html            # Plugin UI
│   └── ui.js              # UI interaction logic
├── tests/                 # Jest tests
├── dist/                  # Compiled output
└── manifest.json          # Figma plugin manifest
```

## 🎨 Features

### UX Templates (8 Types)

1. **User Flow Diagram** - User journey mapping with decision points
2. **Task Flow** - Sequential task analysis
3. **Information Architecture** - Hierarchical content structure
4. **Service Blueprint** - Multi-lane service design
5. **Experience Map** - Journey with emotions and touchpoints
6. **Wireflow** - Screen flows with wireframes
7. **Ecosystem Map** - Platform and stakeholder relationships
8. **Mental Model** - User mental model mapping

### Capabilities

- ✅ Upload JSON files (drag & drop or browse)
- ✅ Auto-detect appropriate UX template
- ✅ Generate diagrams with smart layouts
- ✅ Customize colors, shapes, layouts
- ✅ Export to JSON, YAML, XML, CSV, Markdown
- ✅ Material Design 3 UI
- ✅ Client-side processing (no server required)

## 🛠 Development Commands

```bash
# Development
npm run dev              # Watch mode (TypeScript + Sass)
npm run build            # Production build
npm run build:watch      # Watch TypeScript only

# Styles
npm run styles           # Compile Sass once
npm run styles:watch     # Watch Sass files

# Testing
npm test                 # Run tests
npm run test:watch       # Watch mode for tests
npm run test:coverage    # Generate coverage report

# Code Quality
npm run lint             # Run ESLint
npm run format           # Format with Prettier

# Packaging
npm run package          # Create distributable .zip
npm run clean            # Remove build artifacts
```

## 📦 Build Output

The build process creates:
- `dist/code.js` - Main plugin code (runs in Figma sandbox)
- `public/ui.css` - Compiled styles from SCSS
- Source maps for debugging

## 🧪 Testing

Tests are written with Jest and located in the `tests/` directory. Target coverage: 90%+

```bash
npm test                 # Run all tests
npm run test:watch       # Interactive watch mode
npm run test:coverage    # Coverage report
```

## 📚 Documentation

Comprehensive documentation available in project root:

- `PRD_FigJam_JSON_Diagram_Plugin.md` - Product requirements
- `TECH_ARCHITECTURE.md` - System architecture
- `API_SPECIFICATIONS.md` - TypeScript interfaces
- `DATA_SCHEMAS.md` - Template JSON schemas
- `PHASE1_IMPLEMENTATION.md` - 8-week implementation guide
- `DEVELOPMENT_SETUP.md` - Development environment setup

## 🎨 Design System

Material Design 3 with custom color palette:

- **Navy** (#1A237E) - Primary
- **Red** (#D32F2F) - Accent/Error
- **Light Blue** (#03A9F4) - Secondary
- **White** (#FFFFFF) - Background

Typography: Roboto

## 🔒 Privacy

All processing happens client-side. No data is sent to external servers.

## 📄 License

Private project - not for redistribution

## 🚧 Development Status

**Current Phase:** Week 1 - Foundation Setup ✅

- [x] Project structure
- [x] Build configuration
- [x] TypeScript types
- [x] UI foundation
- [ ] JSONParser implementation
- [ ] StorageService implementation
- [ ] Template system
- [ ] Diagram generation
- [ ] Export functionality

See `PHASE1_IMPLEMENTATION.md` for complete roadmap.

---

**Version:** 1.0.0  
**Author:** UX Design Team  
**Last Updated:** November 2024
