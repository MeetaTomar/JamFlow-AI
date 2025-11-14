# Development Setup & Implementation Guide
## FigJam JSON Diagram Builder Plugin

**Version:** 1.0  
**Date:** November 3, 2025

---

## Table of Contents
1. [Prerequisites](#1-prerequisites)
2. [Environment Setup](#2-environment-setup)
3. [Project Initialization](#3-project-initialization)
4. [Development Workflow](#4-development-workflow)
5. [Build Configuration](#5-build-configuration)
6. [Testing Setup](#6-testing-setup)
7. [Debugging](#7-debugging)
8. [Common Issues](#8-common-issues)

---

## 1. Prerequisites

### 1.1 Required Software

**Figma Desktop App**
- **Version:** Latest stable release
- **Download:** https://www.figma.com/downloads/
- **Purpose:** Required for plugin development (plugins cannot be developed in browser)
- **Verification:**
  ```bash
  # macOS: Check if Figma is installed
  ls -la /Applications/Figma.app
  ```

**Node.js**
- **Version:** 18.x or higher (LTS recommended)
- **Download:** https://nodejs.org/
- **Verification:**
  ```bash
  node --version  # Should show v18.x.x or higher
  npm --version   # Should show 9.x.x or higher
  ```

**Visual Studio Code**
- **Version:** Latest stable
- **Download:** https://code.visualstudio.com/
- **Recommended Extensions:**
  - Figma for VS Code
  - TypeScript and JavaScript Language Features
  - ESLint
  - Prettier - Code formatter
  - Jest
  - Material Icon Theme

**Git**
- **Version:** 2.x or higher
- **Verification:**
  ```bash
  git --version
  ```

### 1.2 Optional Tools

- **Figma Plugin Typings:** Will be installed via npm
- **Chrome/Edge DevTools:** Built into Figma Desktop for debugging

---

## 2. Environment Setup

### 2.1 Create Project Directory

```bash
# Create project directory
mkdir figjam-json-diagram-builder
cd figjam-json-diagram-builder

# Initialize Git repository
git init
```

### 2.2 Initialize npm Project

```bash
# Initialize package.json
npm init -y

# Update package.json with project details
```

**package.json:**
```json
{
  "name": "figjam-json-diagram-builder",
  "version": "1.0.0",
  "description": "FigJam plugin for visualizing JSON data as diagrams using templates",
  "main": "code.js",
  "scripts": {
    "build": "tsc && npm run build:ui",
    "build:ui": "sass src/ui/styles.scss dist/ui.css",
    "watch": "concurrently \"tsc --watch\" \"sass --watch src/ui/styles.scss:dist/ui.css\"",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint src --ext .ts",
    "format": "prettier --write \"src/**/*.{ts,tsx,html,css,scss}\""
  },
  "keywords": ["figma", "figjam", "plugin", "json", "diagram", "visualization"],
  "author": "Your Name",
  "license": "MIT",
  "devDependencies": {
    "@figma/plugin-typings": "^1.90.0",
    "@types/jest": "^29.5.0",
    "@typescript-eslint/eslint-plugin": "^6.0.0",
    "@typescript-eslint/parser": "^6.0.0",
    "concurrently": "^8.2.0",
    "eslint": "^8.50.0",
    "jest": "^29.5.0",
    "prettier": "^3.0.0",
    "sass": "^1.69.0",
    "ts-jest": "^29.1.0",
    "typescript": "^5.2.0"
  },
  "dependencies": {
    "jsonpath-plus": "^7.2.0"
  }
}
```

### 2.3 Install Dependencies

```bash
# Install all dependencies
npm install

# Verify installation
npm list --depth=0
```

---

## 3. Project Initialization

### 3.1 Create Project Structure

```bash
# Create directory structure
mkdir -p src/{core,templates,ui,workers,types}
mkdir -p dist
mkdir -p tests/{unit,integration,e2e}
mkdir -p .vscode

# Create main files
touch src/code.ts                    # Main plugin code
touch src/ui/ui.html                 # Plugin UI
touch src/ui/styles.scss             # UI styles
touch src/ui/ui.ts                   # UI TypeScript
touch manifest.json                  # Plugin manifest
touch tsconfig.json                  # TypeScript config
touch .eslintrc.json                 # ESLint config
touch .prettierrc                    # Prettier config
touch jest.config.js                 # Jest config
touch .gitignore                     # Git ignore
```

### 3.2 Configure TypeScript

**tsconfig.json:**
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "typeRoots": ["./node_modules/@types", "./node_modules/@figma"],
    "types": ["@figma/plugin-typings", "jest"]
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

### 3.3 Configure ESLint

**.eslintrc.json:**
```json
{
  "parser": "@typescript-eslint/parser",
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended"
  ],
  "plugins": ["@typescript-eslint"],
  "env": {
    "browser": true,
    "es2020": true,
    "node": true
  },
  "parserOptions": {
    "ecmaVersion": 2020,
    "sourceType": "module",
    "project": "./tsconfig.json"
  },
  "rules": {
    "@typescript-eslint/no-explicit-any": "warn",
    "@typescript-eslint/explicit-function-return-type": "warn",
    "@typescript-eslint/no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
    "no-console": ["warn", { "allow": ["warn", "error"] }]
  }
}
```

### 3.4 Configure Prettier

**.prettierrc:**
```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "arrowParens": "always"
}
```

### 3.5 Configure Jest

**jest.config.js:**
```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/tests', '<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/types/**',
  ],
  coverageThreshold: {
    global: {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },
  },
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  globals: {
    'ts-jest': {
      tsconfig: {
        esModuleInterop: true,
      },
    },
  },
};
```

### 3.6 Create Manifest

**manifest.json:**
```json
{
  "name": "FigJam JSON Diagram Builder",
  "id": "your-unique-plugin-id",
  "api": "1.0.0",
  "main": "dist/code.js",
  "ui": "dist/ui.html",
  "editorType": ["figjam"],
  "networkAccess": {
    "allowedDomains": ["none"],
    "reasoning": "No external network access required for Phase 1"
  },
  "capabilities": [],
  "enableProposedApi": false,
  "documentAccess": "dynamic-page",
  "permissions": [
    "currentpage"
  ],
  "menu": [
    {
      "name": "Open Diagram Builder",
      "command": "open"
    }
  ]
}
```

### 3.7 Create .gitignore

**.gitignore:**
```gitignore
# Dependencies
node_modules/

# Build outputs
dist/
*.js
*.js.map
*.d.ts

# Except config files
!jest.config.js

# Testing
coverage/
.nyc_output/

# IDE
.vscode/*
!.vscode/settings.json
!.vscode/extensions.json
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Environment
.env
.env.local
```

---

## 4. Development Workflow

### 4.1 Initial Build

```bash
# Build TypeScript and Sass
npm run build

# Verify output
ls -la dist/
# Should see: code.js, ui.html, ui.css
```

### 4.2 Watch Mode for Development

```bash
# Start watch mode (rebuilds on file changes)
npm run watch

# This runs concurrently:
# - TypeScript compiler in watch mode
# - Sass compiler in watch mode
```

### 4.3 Loading Plugin in Figma

**First Time Setup:**
1. Open Figma Desktop App
2. Open or create a FigJam file
3. Go to Menu → Plugins → Development → Import plugin from manifest...
4. Navigate to your project folder and select `manifest.json`

**Running Plugin:**
1. In FigJam: Menu → Plugins → Development → FigJam JSON Diagram Builder
2. Plugin UI should open in a panel

**Reloading After Changes:**
- Option 1: Right-click plugin panel → Reload plugin
- Option 2: Close and re-open plugin from menu
- Option 3: Use keyboard shortcut (if configured)

### 4.4 Hot Reload Setup

**Create reload helper in ui.html:**
```html
<!-- Add to ui.html for development -->
<script>
  if (process.env.NODE_ENV === 'development') {
    // Auto-reload on file changes (optional)
    // Requires additional setup with websocket
  }
</script>
```

---

## 5. Build Configuration

### 5.1 TypeScript Compilation

**Watch mode:**
```bash
tsc --watch
```

**Production build:**
```bash
tsc --declaration --sourceMap false
```

### 5.2 Sass Compilation

**Watch mode:**
```bash
sass --watch src/ui/styles.scss:dist/ui.css
```

**Production build:**
```bash
sass --style=compressed --no-source-map src/ui/styles.scss:dist/ui.css
```

### 5.3 Production Build Script

Add to **package.json**:
```json
{
  "scripts": {
    "build:prod": "tsc --declaration --sourceMap false && sass --style=compressed --no-source-map src/ui/styles.scss:dist/ui.css"
  }
}
```

---

## 6. Testing Setup

### 6.1 Running Tests

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

### 6.2 Example Test File

**tests/unit/JSONParser.test.ts:**
```typescript
import { JSONParser } from '@/core/JSONParser';

describe('JSONParser', () => {
  let parser: JSONParser;

  beforeEach(() => {
    parser = new JSONParser();
  });

  describe('parse', () => {
    it('should parse valid JSON', async () => {
      const result = await parser.parse('{"name": "test"}');
      
      expect(result.success).toBe(true);
      expect(result.data).toEqual({ name: 'test' });
    });

    it('should handle invalid JSON', async () => {
      const result = await parser.parse('{invalid}');
      
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should reject deeply nested JSON', async () => {
      const deepJSON = JSON.stringify({ a: { b: { c: /* ... 100 levels ... */ } } });
      const result = await parser.parse(deepJSON);
      
      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('MAX_DEPTH_EXCEEDED');
    });
  });
});
```

---

## 7. Debugging

### 7.1 Enable Developer Console

In Figma Desktop:
1. Open plugin
2. Right-click on plugin panel → Inspect Element
3. DevTools will open showing Console, Network, etc.

### 7.2 Debug Configuration

**VS Code launch.json:**
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "chrome",
      "request": "attach",
      "name": "Attach to Figma Plugin",
      "port": 9229,
      "webRoot": "${workspaceFolder}/src"
    }
  ]
}
```

### 7.3 Logging Best Practices

```typescript
// Main thread (code.ts)
console.log('[Main]', 'Message');
figma.notify('User-facing message');

// UI thread (ui.ts)
console.log('[UI]', 'Message');

// Web Worker
console.log('[Worker]', 'Message');
```

### 7.4 Common Debug Commands

```typescript
// Log current selection
console.log('Selection:', figma.currentPage.selection);

// Log all nodes on page
console.log('Nodes:', figma.currentPage.children);

// Performance timing
console.time('operation');
// ... code ...
console.timeEnd('operation');
```

---

## 8. Common Issues

### 8.1 TypeScript Compilation Errors

**Issue:** `Cannot find module '@figma/plugin-typings'`

**Solution:**
```bash
npm install --save-dev @figma/plugin-typings
```

**Issue:** `Property 'X' does not exist on type 'PluginAPI'`

**Solution:**
- Check TypeScript version compatibility
- Clear node_modules and reinstall
- Verify tsconfig.json includes correct types

### 8.2 Plugin Not Loading

**Issue:** Plugin doesn't appear in Figma menu

**Solution:**
1. Verify manifest.json is valid JSON
2. Check "editorType" is set to ["figjam"]
3. Ensure dist/code.js exists
4. Try removing and re-importing plugin

**Issue:** "Plugin failed to load"

**Solution:**
1. Check browser console for errors
2. Verify code.ts compiles without errors
3. Check for syntax errors in dist/code.js

### 8.3 UI Issues

**Issue:** UI doesn't display

**Solution:**
1. Verify dist/ui.html exists
2. Check for JavaScript errors in DevTools
3. Ensure figma.showUI() is called correctly

**Issue:** Styles not applying

**Solution:**
1. Verify Sass compiled to dist/ui.css
2. Check CSS is linked in ui.html
3. Clear browser cache in Figma

### 8.4 Build Issues

**Issue:** "tsc: command not found"

**Solution:**
```bash
# Install TypeScript globally
npm install -g typescript

# Or use npx
npx tsc --version
```

**Issue:** Sass compilation errors

**Solution:**
```bash
# Reinstall Sass
npm install --save-dev sass

# Check syntax
sass --check src/ui/styles.scss
```

---

## Next Steps

After setup is complete:
1. Review [TECH_ARCHITECTURE.md](./TECH_ARCHITECTURE.md) for system design
2. Review [API_SPECIFICATIONS.md](./API_SPECIFICATIONS.md) for interfaces
3. Review [DATA_SCHEMAS.md](./DATA_SCHEMAS.md) for data structures
4. Begin Phase 1 implementation following [PHASE1_IMPLEMENTATION.md](./PHASE1_IMPLEMENTATION.md)

For testing guidelines, see [TESTING_STRATEGY.md](./TESTING_STRATEGY.md)

For security implementation, see [SECURITY_IMPLEMENTATION.md](./SECURITY_IMPLEMENTATION.md)
