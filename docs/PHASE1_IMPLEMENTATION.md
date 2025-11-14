# Phase 1 Implementation Guide
## FigJam JSON Diagram Builder Plugin

**Version:** 1.0  
**Duration:** 8 weeks  
**Date:** November 3, 2025

---

## Table of Contents
1. [Overview](#1-overview)
2. [Week 1-2: Foundation](#2-week-1-2-foundation)
3. [Week 3-4: Core Features](#3-week-3-4-core-features)
4. [Week 5-6: Template System](#4-week-5-6-template-system)
5. [Week 7-8: Polish & Testing](#5-week-7-8-polish--testing)
6. [Deliverables Checklist](#6-deliverables-checklist)

---

## 1. Overview

### 1.1 Phase 1 Goals

**Primary Objectives:**
- ✅ JSON file upload and parsing
- ✅ Template-based diagram generation
- ✅ FigJam node/connector creation
- ✅ Diagram export to JSON
- ✅ Material Design UI implementation
- ✅ 8+ built-in templates
- ✅ Local storage for templates and preferences

**Success Criteria:**
- Users can upload JSON files up to 10MB
- Auto-suggestion recommends appropriate templates
- Diagrams generate in <5 seconds for typical files
- All templates render correctly
- Export recreates original JSON structure
- 90%+ test coverage
- WCAG 2.1 AA accessibility compliance

---

## 2. Week 1-2: Foundation

### Week 1: Project Setup & Core Infrastructure

#### Day 1-2: Environment Setup
**Tasks:**
1. Complete development environment setup per [DEVELOPMENT_SETUP.md](./DEVELOPMENT_SETUP.md)
2. Initialize Git repository with proper .gitignore
3. Set up VS Code with recommended extensions
4. Verify Figma Desktop App and plugin loading works

**Deliverables:**
- [ ] Project structure created
- [ ] Dependencies installed
- [ ] Build scripts working
- [ ] Plugin loads in Figma

**Validation:**
```bash
npm run build
# Should output dist/code.js and dist/ui.html without errors
```

#### Day 3-5: Core Classes Foundation

**Tasks:**
1. Implement `JSONParser` class with streaming support
2. Implement `TemplateManager` base class
3. Implement `StorageService` with IndexedDB
4. Add error handling hierarchy

**File: `src/core/JSONParser.ts`**
```typescript
import { ParseResult, ParseError, StructureAnalysis } from '../types';

export class JSONParser {
  private readonly MAX_DEPTH = 50;
  private readonly MAX_SIZE_MB = 10;

  async parse(content: string): Promise<ParseResult> {
    const startTime = performance.now();
    
    try {
      // Size validation
      const sizeInMB = new Blob([content]).size / (1024 * 1024);
      if (sizeInMB > this.MAX_SIZE_MB) {
        return {
          success: false,
          error: {
            message: `File size ${sizeInMB.toFixed(2)}MB exceeds limit of ${this.MAX_SIZE_MB}MB`,
            code: 'FILE_TOO_LARGE'
          },
          processingTime: performance.now() - startTime,
          memoryUsed: 0
        };
      }

      // Sanitize input
      const sanitized = this.sanitize(content);

      // Depth validation
      if (!this.validateDepth(sanitized)) {
        return {
          success: false,
          error: {
            message: `JSON depth exceeds maximum of ${this.MAX_DEPTH} levels`,
            code: 'MAX_DEPTH_EXCEEDED'
          },
          processingTime: performance.now() - startTime,
          memoryUsed: 0
        };
      }

      // Parse JSON
      const data = JSON.parse(sanitized);

      // Analyze structure
      const analysis = this.analyzeStructure(data);

      const processingTime = performance.now() - startTime;

      return {
        success: true,
        data,
        analysis,
        processingTime,
        memoryUsed: this.estimateMemoryUsage(data)
      };

    } catch (error: any) {
      return {
        success: false,
        error: {
          message: error.message,
          code: 'PARSE_ERROR',
          suggestions: this.getSuggestions(error.message)
        },
        processingTime: performance.now() - startTime,
        memoryUsed: 0
      };
    }
  }

  sanitize(content: string): string {
    // Remove BOM
    if (content.charCodeAt(0) === 0xFEFF) {
      content = content.slice(1);
    }
    
    // Trim whitespace
    return content.trim();
  }

  private validateDepth(content: string): boolean {
    let depth = 0;
    let maxDepth = 0;
    
    for (const char of content) {
      if (char === '{' || char === '[') {
        depth++;
        maxDepth = Math.max(maxDepth, depth);
        if (maxDepth > this.MAX_DEPTH) return false;
      } else if (char === '}' || char === ']') {
        depth--;
      }
    }
    
    return true;
  }

  analyzeStructure(data: any): StructureAnalysis {
    const analysis: StructureAnalysis = {
      depth: 0,
      totalKeys: 0,
      arrayCount: 0,
      objectCount: 0,
      patterns: [],
      recommendedTemplates: []
    };

    const traverse = (obj: any, currentDepth: number) => {
      analysis.depth = Math.max(analysis.depth, currentDepth);

      if (Array.isArray(obj)) {
        analysis.arrayCount++;
        obj.forEach(item => traverse(item, currentDepth + 1));
      } else if (typeof obj === 'object' && obj !== null) {
        analysis.objectCount++;
        const keys = Object.keys(obj);
        analysis.totalKeys += keys.length;
        keys.forEach(key => traverse(obj[key], currentDepth + 1));
      }
    };

    traverse(data, 0);

    // Detect patterns
    analysis.patterns = this.detectPatterns(data);
    analysis.recommendedTemplates = this.recommendTemplates(analysis.patterns);

    return analysis;
  }

  private detectPatterns(data: any): DetectedPattern[] {
    const patterns: DetectedPattern[] = [];

    // Check for user flow pattern
    if (data.screens || data.pages || data.steps) {
      const hasFlow = data.screens?.some((s: any) => s.next || s.transitions) ||
                      data.pages?.some((p: any) => p.next) ||
                      data.steps?.some((s: any) => s.next);
      if (hasFlow) {
        patterns.push({
          type: 'user-flow',
          confidence: 0.95,
          evidence: ['Contains screens/pages with navigation flow']
        });
      }
    }

    // Check for service blueprint pattern
    if (data.touchpoints || data.stages || data.serviceStages) {
      const hasStages = data.touchpoints?.some((t: any) => t.stage || t.frontstage || t.backstage);
      if (hasStages) {
        patterns.push({
          type: 'service-blueprint',
          confidence: 0.9,
          evidence: ['Contains touchpoints with stage definitions']
        });
      }
    }

    // Check for experience map pattern
    if (data.phases || data.journey || data.userJourney) {
      const hasExperience = data.phases?.some((p: any) => p.emotions || p.touchpoints || p.painPoints) ||
                           data.journey?.phases;
      if (hasExperience) {
        patterns.push({
          type: 'experience-map',
          confidence: 0.92,
          evidence: ['Contains phases with emotions and touchpoints']
        });
      }
    }

    // Check for information architecture pattern
    if (data.sitemap || data.navigation || data.hierarchy) {
      patterns.push({
        type: 'information-architecture',
        confidence: 0.88,
        evidence: ['Contains hierarchical navigation structure']
      });
    }

    // Check for task flow pattern
    if (data.tasks || data.taskFlow) {
      const hasTasks = data.tasks?.some((t: any) => t.steps || t.sequence);
      if (hasTasks) {
        patterns.push({
          type: 'task-flow',
          confidence: 0.85,
          evidence: ['Contains tasks with sequential steps']
        });
      }
    }

    // Check for wireflow pattern
    if (data.screens || data.wireframes) {
      const hasWireframes = data.screens?.some((s: any) => s.wireframe || s.mockup || s.interactions) ||
                           data.wireframes?.length > 0;
      if (hasWireframes) {
        patterns.push({
          type: 'wireflow',
          confidence: 0.93,
          evidence: ['Contains screens with wireframe images or interaction details']
        });
      }
    }

    // Check for ecosystem map pattern
    if (data.entities || data.stakeholders || data.ecosystem) {
      const hasRelationships = data.entities?.some((e: any) => e.relationships || e.connections) ||
                              data.stakeholders?.some((s: any) => s.relatedTo);
      if (hasRelationships) {
        patterns.push({
          type: 'ecosystem-map',
          confidence: 0.87,
          evidence: ['Contains entities/stakeholders with defined relationships']
        });
      }
    }

    // Check for mental model pattern
    if (data.concepts || data.mentalModel || data.cognitiveMap) {
      const hasConcepts = data.concepts?.some((c: any) => c.relatedTo || c.associations || c.relationships);
      if (hasConcepts) {
        patterns.push({
          type: 'mental-model',
          confidence: 0.84,
          evidence: ['Contains concepts with associations and cognitive relationships']
        });
      }
    }

    return patterns;
  }

  private recommendTemplates(patterns: DetectedPattern[]): string[] {
    const recommendations: string[] = [];

    patterns.forEach(pattern => {
      if (pattern.confidence > 0.8) {
        switch (pattern.type) {
          case 'user-flow':
            recommendations.push('user-flow-basic');
            break;
          case 'service-blueprint':
            recommendations.push('service-blueprint');
            break;
          case 'experience-map':
            recommendations.push('experience-map');
            break;
          case 'information-architecture':
            recommendations.push('sitemap-hierarchy');
            break;
          case 'task-flow':
            recommendations.push('task-flow-linear');
            break;
          case 'wireflow':
            recommendations.push('wireflow-diagram');
            break;
          case 'ecosystem-map':
            recommendations.push('ecosystem-map');
            break;
          case 'mental-model':
            recommendations.push('mental-model-diagram');
            break;
        }
      }
    });

    return recommendations;
  }

  private estimateMemoryUsage(data: any): number {
    return JSON.stringify(data).length * 2; // Rough estimate in bytes
  }

  private getSuggestions(errorMessage: string): string[] {
    const suggestions: string[] = [];

    if (errorMessage.includes('Unexpected token')) {
      suggestions.push('Check for missing or extra commas');
      suggestions.push('Ensure all strings are properly quoted');
      suggestions.push('Verify brackets and braces are balanced');
    }

    if (errorMessage.includes('Unexpected end')) {
      suggestions.push('Check for missing closing brackets or braces');
    }

    return suggestions;
  }

  extractByPath(data: any, path: string): any[] {
    // Simple JSONPath implementation
    // For production, use jsonpath-plus library
    const results: any[] = [];
    
    // TODO: Implement full JSONPath support
    // For now, support simple paths like "$.key.subkey"
    
    return results;
  }
}
```

**File: `src/core/StorageService.ts`**
```typescript
import { DiagramTemplate, TemplateCategory } from '../types';

export class StorageService {
  private db: IDBDatabase | null = null;
  private readonly DB_NAME = 'FigJamDiagramBuilder';
  private readonly DB_VERSION = 1;

  async initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Templates store
        if (!db.objectStoreNames.contains('templates')) {
          const templateStore = db.createObjectStore('templates', { keyPath: 'id' });
          templateStore.createIndex('byCategory', 'category', { unique: false });
          templateStore.createIndex('byAuthor', 'author', { unique: false });
          templateStore.createIndex('byCreated', 'created', { unique: false });
        }

        // Preferences store
        if (!db.objectStoreNames.contains('preferences')) {
          db.createObjectStore('preferences', { keyPath: 'key' });
        }

        // Sessions store
        if (!db.objectStoreNames.contains('sessions')) {
          db.createObjectStore('sessions', { keyPath: 'id', autoIncrement: true });
        }

        // Cache store
        if (!db.objectStoreNames.contains('cache')) {
          db.createObjectStore('cache', { keyPath: 'key' });
        }
      };
    });
  }

  async saveTemplate(template: DiagramTemplate): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction('templates', 'readwrite');
      const store = tx.objectStore('templates');
      const request = store.put(template);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getTemplate(id: string): Promise<DiagramTemplate | null> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction('templates', 'readonly');
      const store = tx.objectStore('templates');
      const request = store.get(id);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  }

  async getAllTemplates(category?: TemplateCategory): Promise<DiagramTemplate[]> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction('templates', 'readonly');
      const store = tx.objectStore('templates');

      if (category) {
        const index = store.index('byCategory');
        const request = index.getAll(category);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
      } else {
        const request = store.getAll();
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
      }
    });
  }

  async deleteTemplate(id: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction('templates', 'readwrite');
      const store = tx.objectStore('templates');
      const request = store.delete(id);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async savePreference(key: string, value: any): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction('preferences', 'readwrite');
      const store = tx.objectStore('preferences');
      const request = store.put({ key, value, updatedAt: new Date() });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getPreference(key: string): Promise<any> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction('preferences', 'readonly');
      const store = tx.objectStore('preferences');
      const request = store.get(key);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result?.value);
    });
  }

  async clearCache(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction('cache', 'readwrite');
      const store = tx.objectStore('cache');
      const request = store.clear();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }
}
```

**Deliverables:**
- [ ] JSONParser implementation complete
- [ ] StorageService implementation complete
- [ ] Error types defined
- [ ] Unit tests for both classes (>90% coverage)

**Tests to Write:**
```typescript
// tests/unit/JSONParser.test.ts
- ✅ Parse valid JSON
- ✅ Reject invalid JSON
- ✅ Detect depth violations
- ✅ Detect size violations
- ✅ Analyze structure correctly
- ✅ Recommend templates based on patterns

// tests/unit/StorageService.test.ts
- ✅ Initialize database
- ✅ Save and retrieve templates
- ✅ Query by category
- ✅ Delete templates
- ✅ Save and retrieve preferences
```

---

### Week 2: UI Foundation

#### Day 1-3: Material Design UI Setup

**File: `src/ui/ui.html`**
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>JSON Diagram Builder</title>
  <link rel="stylesheet" href="ui.css">
  <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet">
</head>
<body>
  <div class="plugin-container">
    <!-- Header -->
    <header class="plugin-header">
      <h1 class="plugin-title">JSON Diagram Builder</h1>
    </header>

    <!-- Main Content -->
    <main class="plugin-main">
      <!-- Step 1: Upload File -->
      <section id="upload-section" class="section">
        <h2 class="section-title">1. Upload JSON File</h2>
        <div class="upload-area" id="upload-area">
          <span class="material-icons upload-icon">cloud_upload</span>
          <p class="upload-text">Drop JSON file here or click to browse</p>
          <input type="file" id="file-input" accept=".json" hidden>
        </div>
        <div id="file-info" class="file-info" hidden>
          <span class="material-icons">description</span>
          <span id="file-name">No file selected</span>
          <button id="clear-file" class="btn-icon">
            <span class="material-icons">close</span>
          </button>
        </div>
      </section>

      <!-- Step 2: Select Template -->
      <section id="template-section" class="section" hidden>
        <h2 class="section-title">2. Select Template</h2>
        <div class="template-filters">
          <select id="category-filter" class="select-field">
            <option value="">All Categories</option>
            <option value="user-flow">User Flow</option>
            <option value="task-flow">Task Flow</option>
            <option value="information-architecture">Information Architecture</option>
            <option value="service-blueprint">Service Blueprint</option>
            <option value="experience-map">Experience Map</option>
            <option value="wireflow">Wireflow</option>
            <option value="ecosystem-map">Ecosystem Map</option>
            <option value="mental-model">Mental Model</option>
          </select>
        </div>
        <div id="template-grid" class="template-grid"></div>
      </section>

      <!-- Step 3: Generate -->
      <section id="generate-section" class="section" hidden>
        <h2 class="section-title">3. Generate Diagram</h2>
        <button id="generate-btn" class="btn btn-primary">
          <span class="material-icons">auto_awesome</span>
          Generate Diagram
        </button>
      </section>

      <!-- Progress Overlay -->
      <div id="progress-overlay" class="progress-overlay" hidden>
        <div class="progress-content">
          <div class="spinner"></div>
          <p id="progress-text">Processing...</p>
          <div class="progress-bar">
            <div id="progress-fill" class="progress-fill"></div>
          </div>
        </div>
      </div>
    </main>
  </div>

  <script src="ui.js"></script>
</body>
</html>
```

**File: `src/ui/styles.scss`**
```scss
// Material Design Variables
$color-primary: #1A237E;
$color-secondary: #03A9F4;
$color-accent: #D32F2F;
$color-background: #FFFFFF;
$color-surface: #F5F5F5;
$color-text-primary: #212121;
$color-text-secondary: #757575;
$color-border: #E0E0E0;

$font-family: 'Roboto', sans-serif;
$font-size-base: 14px;
$spacing-unit: 8px;

// Reset & Base
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: $font-family;
  font-size: $font-size-base;
  color: $color-text-primary;
  background: $color-background;
}

// Plugin Container
.plugin-container {
  width: 360px;
  height: 600px;
  display: flex;
  flex-direction: column;
}

// Header
.plugin-header {
  padding: $spacing-unit * 2;
  background: $color-primary;
  color: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.plugin-title {
  font-size: 18px;
  font-weight: 500;
}

// Main Content
.plugin-main {
  flex: 1;
  overflow-y: auto;
  padding: $spacing-unit * 2;
}

// Sections
.section {
  margin-bottom: $spacing-unit * 3;
}

.section-title {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: $spacing-unit * 2;
  color: $color-text-primary;
}

// Upload Area
.upload-area {
  border: 2px dashed $color-border;
  border-radius: 8px;
  padding: $spacing-unit * 4;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: $color-primary;
    background: rgba($color-primary, 0.02);
  }
}

.upload-icon {
  font-size: 48px;
  color: $color-text-secondary;
  margin-bottom: $spacing-unit;
}

.upload-text {
  color: $color-text-secondary;
}

// Buttons
.btn {
  display: inline-flex;
  align-items: center;
  gap: $spacing-unit;
  padding: $spacing-unit * 1.5 $spacing-unit * 3;
  border: none;
  border-radius: 4px;
  font-family: $font-family;
  font-size: $font-size-base;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &-primary {
    background: $color-primary;
    color: white;

    &:hover {
      background: darken($color-primary, 5%);
      box-shadow: 0 2px 8px rgba($color-primary, 0.3);
    }
  }
}

// Template Grid
.template-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: $spacing-unit * 2;
}

.template-card {
  border: 1px solid $color-border;
  border-radius: 8px;
  padding: $spacing-unit * 2;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: $color-primary;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  &.selected {
    border-color: $color-primary;
    background: rgba($color-primary, 0.05);
  }
}

// Progress Overlay
.progress-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid $color-border;
  border-top-color: $color-primary;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
```

**Deliverables:**
- [ ] UI HTML structure complete
- [ ] Material Design styles implemented
- [ ] Responsive layout (360px width)
- [ ] All UI states designed

#### Day 4-5: UI-Main Thread Communication

**File: `src/code.ts`**
```typescript
import { StorageService } from './core/StorageService';
import { TemplateManager } from './templates/TemplateManager';
import { JSONParser } from './core/JSONParser';

let storageService: StorageService;
let templateManager: TemplateManager;
let jsonParser: JSONParser;

// Plugin initialization
figma.showUI(__html__, { width: 360, height: 600 });

async function init() {
  // Initialize services
  storageService = new StorageService();
  await storageService.initialize();

  templateManager = new TemplateManager(storageService);
  await templateManager.initialize();

  jsonParser = new JSONParser();

  // Send initial data to UI
  const templates = await templateManager.getAllTemplates();
  figma.ui.postMessage({
    type: 'INIT',
    payload: { templates }
  });
}

// Handle messages from UI
figma.ui.onmessage = async (msg) => {
  switch (msg.type) {
    case 'UPLOAD_FILE':
      await handleFileUpload(msg.payload);
      break;
      
    case 'SELECT_TEMPLATE':
      await handleTemplateSelection(msg.payload);
      break;
      
    case 'GENERATE_DIAGRAM':
      await handleGeneration(msg.payload);
      break;
      
    case 'EXPORT_DIAGRAM':
      await handleExport(msg.payload);
      break;
  }
};

init();
```

**Deliverables:**
- [ ] Message passing protocol implemented
- [ ] Plugin lifecycle handlers complete
- [ ] Error handling in place

---

## 3. Week 3-4: Core Features

### Week 3: Diagram Generation Engine

#### Day 1-2: DiagramGenerator Implementation

**File: `src/core/DiagramGenerator.ts`**
```typescript
import { DiagramTemplate, TemplateFieldMapping, NodeData } from '../types';

export class DiagramGenerator {
  async generate(
    data: any,
    template: DiagramTemplate
  ): Promise<GenerationResult> {
    try {
      // Step 1: Extract and map data
      const mappedData = await this.mapDataToTemplate(data, template);
      
      // Step 2: Calculate layout
      const layoutData = await this.calculateLayout(mappedData, template);
      
      // Step 3: Generate node configurations
      const nodeConfigs = this.createNodeConfigurations(layoutData, template);
      
      // Step 4: Create FigJam nodes
      const nodes = await this.createFigJamNodes(nodeConfigs);
      
      // Step 5: Create connections
      const connections = await this.createConnections(nodes, layoutData);
      
      return {
        success: true,
        nodes,
        connections,
        metadata: {
          nodeCount: nodes.length,
          connectionCount: connections.length
        }
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  private async mapDataToTemplate(
    data: any,
    template: DiagramTemplate
  ): Promise<MappedData[]> {
    const mappedItems: MappedData[] = [];
    
    for (const mapping of template.fieldMappings) {
      const values = this.extractByJSONPath(data, mapping.jsonPath);
      
      values.forEach((value, index) => {
        if (!mappedItems[index]) {
          mappedItems[index] = { fields: {} };
        }
        
        mappedItems[index].fields[mapping.templateField] = {
          value,
          dataType: mapping.dataType,
          required: mapping.required
        };
      });
    }
    
    return mappedItems;
  }

  private async calculateLayout(
    mappedData: MappedData[],
    template: DiagramTemplate
  ): Promise<LayoutResult> {
    const { algorithm, parameters, spacing } = template.layout;
    
    switch (algorithm) {
      case 'hierarchical':
        return this.hierarchicalLayout(mappedData, parameters, spacing);
      case 'grid':
        return this.gridLayout(mappedData, parameters, spacing);
      case 'force-directed':
        return this.forceDirectedLayout(mappedData, parameters, spacing);
      default:
        throw new Error(`Unknown layout algorithm: ${algorithm}`);
    }
  }

  private hierarchicalLayout(
    data: MappedData[],
    params: any,
    spacing: any
  ): LayoutResult {
    const positions: Position[] = [];
    const levels: Map<number, number> = new Map();
    
    // Build hierarchy from data
    const hierarchy = this.buildHierarchy(data);
    
    // Assign levels
    this.assignLevels(hierarchy, 0, levels);
    
    // Calculate positions
    hierarchy.forEach((node, index) => {
      const level = levels.get(index) || 0;
      const nodesAtLevel = Array.from(levels.values()).filter(l => l === level).length;
      const indexAtLevel = Array.from(levels.entries())
        .filter(([_, l]) => l === level)
        .findIndex(([i, _]) => i === index);
      
      positions.push({
        x: indexAtLevel * spacing.horizontal,
        y: level * spacing.vertical,
        width: 200,
        height: 80
      });
    });
    
    return {
      positions,
      connections: this.extractConnections(hierarchy, positions)
    };
  }

  private gridLayout(
    data: MappedData[],
    params: any,
    spacing: any
  ): LayoutResult {
    const positions: Position[] = [];
    const maxPerRow = params.maxNodesPerRow || 3;
    
    data.forEach((item, index) => {
      const row = Math.floor(index / maxPerRow);
      const col = index % maxPerRow;
      
      positions.push({
        x: col * spacing.horizontal,
        y: row * spacing.vertical,
        width: 200,
        height: 80
      });
    });
    
    return {
      positions,
      connections: [] // Grid typically has manual connections
    };
  }

  private forceDirectedLayout(
    data: MappedData[],
    params: any,
    spacing: any
  ): LayoutResult {
    const positions: Position[] = [];
    const { springTension = 0.3, repulsionForce = 1000, iterations = 300 } = params;
    
    // Initialize random positions
    data.forEach(() => {
      positions.push({
        x: Math.random() * 1000,
        y: Math.random() * 1000,
        width: 120,
        height: 120,
        vx: 0,
        vy: 0
      });
    });
    
    // Build connection graph
    const connections = this.buildConnectionGraph(data);
    
    // Run force-directed simulation
    for (let iter = 0; iter < iterations; iter++) {
      // Apply repulsive forces between all nodes
      for (let i = 0; i < positions.length; i++) {
        for (let j = i + 1; j < positions.length; j++) {
          const dx = positions[j].x - positions[i].x;
          const dy = positions[j].y - positions[i].y;
          const distance = Math.sqrt(dx * dx + dy * dy) || 1;
          
          const force = repulsionForce / (distance * distance);
          const fx = (dx / distance) * force;
          const fy = (dy / distance) * force;
          
          positions[i].vx! -= fx;
          positions[i].vy! -= fy;
          positions[j].vx! += fx;
          positions[j].vy! += fy;
        }
      }
      
      // Apply attractive forces for connected nodes
      connections.forEach(conn => {
        const dx = positions[conn.to].x - positions[conn.from].x;
        const dy = positions[conn.to].y - positions[conn.from].y;
        const distance = Math.sqrt(dx * dx + dy * dy) || 1;
        
        const force = distance * springTension;
        const fx = (dx / distance) * force;
        const fy = (dy / distance) * force;
        
        positions[conn.from].vx! += fx;
        positions[conn.from].vy! += fy;
        positions[conn.to].vx! -= fx;
        positions[conn.to].vy! -= fy;
      });
      
      // Update positions
      positions.forEach(pos => {
        pos.x += pos.vx! * 0.1;
        pos.y += pos.vy! * 0.1;
        pos.vx! *= 0.9; // Damping
        pos.vy! *= 0.9;
      });
    }
    
    return { positions, connections };
  }

  private createNodeConfigurations(
    layout: LayoutResult,
    template: DiagramTemplate
  ): NodeConfig[] {
    return layout.positions.map((pos, index) => ({
      position: { x: pos.x, y: pos.y },
      size: { width: pos.width, height: pos.height },
      style: this.getNodeStyle(index, template),
      content: this.getNodeContent(index, template)
    }));
  }

  private async createFigJamNodes(configs: NodeConfig[]): Promise<any[]> {
    const nodes: any[] = [];
    
    for (const config of configs) {
      const sticky = figma.createSticky();
      sticky.x = config.position.x;
      sticky.y = config.position.y;
      sticky.resize(config.size.width, config.size.height);
      
      // Apply styling
      if (config.style.fill) {
        sticky.fills = [{ type: 'SOLID', color: this.hexToRgb(config.style.fill) }];
      }
      
      // Add content
      await figma.loadFontAsync({ family: "Roboto", style: "Regular" });
      sticky.text.characters = config.content;
      
      nodes.push(sticky);
      figma.currentPage.appendChild(sticky);
    }
    
    return nodes;
  }

  private async createConnections(
    nodes: any[],
    layout: LayoutResult
  ): Promise<any[]> {
    const connectors: any[] = [];
    
    for (const conn of layout.connections) {
      const connector = figma.createConnector();
      connector.connectorStart = {
        endpointNodeId: nodes[conn.from].id,
        magnet: 'AUTO'
      };
      connector.connectorEnd = {
        endpointNodeId: nodes[conn.to].id,
        magnet: 'AUTO'
      };
      
      connectors.push(connector);
      figma.currentPage.appendChild(connector);
    }
    
    return connectors;
  }

  private extractByJSONPath(data: any, path: string): any[] {
    // Simplified JSONPath implementation
    // Use jsonpath-plus library in production
    const results: any[] = [];
    
    // Handle simple paths like "$.screens[*].name"
    const pathParts = path.replace('$', '').split(/[\[\]\.]/g).filter(p => p && p !== '*');
    
    let current: any = data;
    for (const part of pathParts) {
      if (Array.isArray(current)) {
        current = current.map(item => item[part]).flat();
      } else if (current && typeof current === 'object') {
        current = current[part];
      } else {
        return [];
      }
    }
    
    return Array.isArray(current) ? current : [current];
  }

  private buildHierarchy(data: MappedData[]): Map<number, number[]> {
    const hierarchy = new Map<number, number[]>();
    
    data.forEach((item, index) => {
      const nextField = item.fields['next_step'] || item.fields['next'] || item.fields['children'];
      if (nextField && nextField.value) {
        const targets = Array.isArray(nextField.value) ? nextField.value : [nextField.value];
        hierarchy.set(index, targets.map((t: any) => data.findIndex(d => d.fields['name']?.value === t)));
      } else {
        hierarchy.set(index, []);
      }
    });
    
    return hierarchy;
  }

  private assignLevels(
    hierarchy: Map<number, number[]>,
    startNode: number,
    levels: Map<number, number>,
    currentLevel: number = 0
  ): void {
    if (!levels.has(startNode)) {
      levels.set(startNode, currentLevel);
    }
    
    const children = hierarchy.get(startNode) || [];
    children.forEach(child => {
      this.assignLevels(hierarchy, child, levels, currentLevel + 1);
    });
  }

  private extractConnections(
    hierarchy: Map<number, number[]>,
    positions: Position[]
  ): Connection[] {
    const connections: Connection[] = [];
    
    hierarchy.forEach((targets, source) => {
      targets.forEach(target => {
        if (target >= 0 && target < positions.length) {
          connections.push({ from: source, to: target });
        }
      });
    });
    
    return connections;
  }

  private buildConnectionGraph(data: MappedData[]): Connection[] {
    const connections: Connection[] = [];
    
    data.forEach((item, index) => {
      const relatedField = item.fields['relationships'] || 
                          item.fields['relatedTo'] || 
                          item.fields['connections'];
      
      if (relatedField && Array.isArray(relatedField.value)) {
        relatedField.value.forEach((target: any) => {
          const targetIndex = data.findIndex(d => 
            d.fields['name']?.value === (typeof target === 'string' ? target : target.to)
          );
          if (targetIndex >= 0) {
            connections.push({ from: index, to: targetIndex });
          }
        });
      }
    });
    
    return connections;
  }

  private getNodeStyle(index: number, template: DiagramTemplate): any {
    return template.styling.nodes.default;
  }

  private getNodeContent(index: number, template: DiagramTemplate): string {
    return `Node ${index + 1}`;
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16) / 255,
      g: parseInt(result[2], 16) / 255,
      b: parseInt(result[3], 16) / 255
    } : { r: 0, g: 0, b: 0 };
  }
}

interface MappedData {
  fields: Record<string, any>;
}

interface Position {
  x: number;
  y: number;
  width: number;
  height: number;
  vx?: number;
  vy?: number;
}

interface Connection {
  from: number;
  to: number;
}

interface LayoutResult {
  positions: Position[];
  connections: Connection[];
}

interface NodeConfig {
  position: { x: number; y: number };
  size: { width: number; height: number };
  style: any;
  content: string;
}

interface GenerationResult {
  success: boolean;
  nodes?: any[];
  connections?: any[];
  metadata?: any;
  error?: string;
}
```

**Deliverables:**
- [ ] DiagramGenerator class complete
- [ ] All 3 layout algorithms implemented (hierarchical, grid, force-directed)
- [ ] JSONPath extraction working
- [ ] FigJam node creation functional

#### Day 3-4: Layout Algorithm Testing

**Testing Plan:**
1. Test hierarchical layout with user flows (5+ levels deep)
2. Test grid layout with service blueprints (3-column layout)
3. Test force-directed layout with ecosystem maps (10+ entities)
4. Performance testing with large datasets (100+ nodes)

**File: `tests/DiagramGenerator.test.ts`**
```typescript
import { DiagramGenerator } from '../src/core/DiagramGenerator';

describe('DiagramGenerator', () => {
  let generator: DiagramGenerator;
  
  beforeEach(() => {
    generator = new DiagramGenerator();
  });
  
  test('generates hierarchical layout correctly', async () => {
    const data = {
      screens: [
        { name: 'Home', next: ['Profile', 'Settings'] },
        { name: 'Profile', next: ['Edit'] },
        { name: 'Settings', next: [] },
        { name: 'Edit', next: ['Save'] },
        { name: 'Save', next: [] }
      ]
    };
    
    const template = { /* user flow template */ };
    const result = await generator.generate(data, template);
    
    expect(result.success).toBe(true);
    expect(result.nodes).toHaveLength(5);
    expect(result.connections).toHaveLength(4);
  });
  
  test('handles force-directed layout for networks', async () => {
    const data = {
      entities: [
        { name: 'User', relationships: [{ to: 'Platform' }] },
        { name: 'Platform', relationships: [{ to: 'Service' }] },
        { name: 'Service', relationships: [{ to: 'User' }] }
      ]
    };
    
    const template = { /* ecosystem template */ };
    const result = await generator.generate(data, template);
    
    expect(result.success).toBe(true);
    expect(result.nodes).toHaveLength(3);
  });
});
```

**Deliverables:**
- [ ] Unit tests with 90%+ coverage
- [ ] Layout algorithm validation
- [ ] Performance benchmarks documented

#### Day 5: Export System Integration

**File: `src/core/ExportService.ts` (Already implemented in TECH_ARCHITECTURE.md)**

Integrate the ExportService into main code.ts:

```typescript
import { ExportService } from './core/ExportService';

figma.ui.onmessage = async (msg) => {
  if (msg.type === 'export-diagram') {
    const exportService = new ExportService();
    const selection = figma.currentPage.selection;
    
    // Extract diagram data from selection
    const diagramData = extractDiagramData(selection);
    
    // Export in requested format
    const result = await exportService.exportDiagram(
      diagramData,
      msg.format,
      msg.options
    );
    
    // Send result to UI for download
    figma.ui.postMessage({
      type: 'export-ready',
      data: result
    });
  }
};

function extractDiagramData(nodes: readonly SceneNode[]): any {
  // Convert FigJam nodes back to JSON structure
  const data: any = {
    nodes: [],
    connections: []
  };
  
  nodes.forEach(node => {
    if (node.type === 'STICKY') {
      data.nodes.push({
        name: node.text.characters,
        type: 'sticky',
        position: { x: node.x, y: node.y }
      });
    } else if (node.type === 'CONNECTOR') {
      data.connections.push({
        from: node.connectorStart.endpointNodeId,
        to: node.connectorEnd.endpointNodeId
      });
    }
  });
  
  return data;
}
```

**Deliverables:**
- [ ] Export functionality integrated
- [ ] All 5 formats tested (JSON, YAML, XML, CSV, Markdown)
- [ ] Download UI working

---

### Week 4: Template System & Mapping

#### Day 1-2: Template Gallery UI

**File: `src/ui/TemplateGallery.ts`**
```typescript
export class TemplateGallery {
  private container: HTMLElement;
  private templates: DiagramTemplate[] = [];
  private selectedCategory: string = 'all';
  
  constructor(containerId: string) {
    this.container = document.getElementById(containerId)!;
    this.initialize();
  }
  
  async initialize(): Promise<void> {
    await this.loadTemplates();
    this.render();
    this.attachEventListeners();
  }
  
  private async loadTemplates(): Promise<void> {
    // Request templates from main thread
    parent.postMessage({ pluginMessage: { type: 'get-templates' } }, '*');
    
    // Wait for response
    window.onmessage = (event) => {
      if (event.data.pluginMessage?.type === 'templates-loaded') {
        this.templates = event.data.pluginMessage.templates;
        this.render();
      }
    };
  }
  
  private render(): void {
    const filteredTemplates = this.selectedCategory === 'all'
      ? this.templates
      : this.templates.filter(t => t.category === this.selectedCategory);
    
    this.container.innerHTML = `
      <div class="template-gallery">
        <div class="category-filters">
          ${this.renderCategoryFilters()}
        </div>
        <div class="template-grid">
          ${filteredTemplates.map(t => this.renderTemplateCard(t)).join('')}
        </div>
      </div>
    `;
  }
  
  private renderCategoryFilters(): string {
    const categories = [
      { id: 'all', label: 'All Templates' },
      { id: 'user-flow', label: 'User Flows' },
      { id: 'task-flow', label: 'Task Flows' },
      { id: 'information-architecture', label: 'IA / Sitemaps' },
      { id: 'service-blueprint', label: 'Service Blueprints' },
      { id: 'experience-map', label: 'Experience Maps' },
      { id: 'wireflow', label: 'Wireflows' },
      { id: 'ecosystem-map', label: 'Ecosystem Maps' },
      { id: 'mental-model', label: 'Mental Models' }
    ];
    
    return categories.map(cat => `
      <button 
        class="category-filter ${cat.id === this.selectedCategory ? 'active' : ''}"
        data-category="${cat.id}"
      >
        ${cat.label}
      </button>
    `).join('');
  }
  
  private renderTemplateCard(template: DiagramTemplate): string {
    return `
      <div class="template-card" data-template-id="${template.id}">
        <div class="template-thumbnail">
          <img src="${template.thumbnail}" alt="${template.name}">
        </div>
        <div class="template-info">
          <h3 class="template-name">${template.name}</h3>
          <p class="template-description">${template.description}</p>
          <button class="btn-use-template" data-template-id="${template.id}">
            Use Template
          </button>
        </div>
      </div>
    `;
  }
  
  private attachEventListeners(): void {
    // Category filter clicks
    this.container.querySelectorAll('.category-filter').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.selectedCategory = (e.target as HTMLElement).dataset.category!;
        this.render();
      });
    });
    
    // Template selection clicks
    this.container.querySelectorAll('.btn-use-template').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const templateId = (e.target as HTMLElement).dataset.templateId!;
        this.onTemplateSelected(templateId);
      });
    });
  }
  
  private onTemplateSelected(templateId: string): void {
    parent.postMessage({ 
      pluginMessage: { 
        type: 'template-selected',
        templateId 
      } 
    }, '*');
  }
}
```

**Deliverables:**
- [ ] Template gallery UI complete
- [ ] Category filtering working
- [ ] Template preview functional

#### Day 3-4: Auto-Mapping System

**File: `src/templates/AutoMapper.ts`**
```typescript
export class AutoMapper {
  /**
   * Automatically map JSON data to template fields
   */
  async autoMap(
    data: any,
    template: DiagramTemplate
  ): Promise<MappingResult> {
    const mappings: FieldMapping[] = [];
    const confidence: number[] = [];
    
    for (const templateField of template.fieldMappings) {
      const match = this.findBestMatch(data, templateField);
      
      if (match) {
        mappings.push({
          templateField: templateField.templateField,
          jsonPath: match.path,
          confidence: match.confidence
        });
        confidence.push(match.confidence);
      }
    }
    
    const avgConfidence = confidence.reduce((a, b) => a + b, 0) / confidence.length;
    
    return {
      mappings,
      confidence: avgConfidence,
      suggestions: this.generateSuggestions(mappings, template)
    };
  }
  
  private findBestMatch(
    data: any,
    templateField: TemplateFieldMapping
  ): PathMatch | null {
    const candidates = this.findCandidatePaths(data, templateField);
    
    if (candidates.length === 0) return null;
    
    // Score candidates
    const scored = candidates.map(path => ({
      path,
      confidence: this.scoreMatch(path, templateField)
    }));
    
    // Return best match
    scored.sort((a, b) => b.confidence - a.confidence);
    return scored[0].confidence > 0.5 ? scored[0] : null;
  }
  
  private findCandidatePaths(
    data: any,
    templateField: TemplateFieldMapping
  ): string[] {
    const paths: string[] = [];
    const fieldName = templateField.templateField;
    
    // Search for similar key names
    this.traverseObject(data, '', (path, value, key) => {
      if (this.keySimilarity(key, fieldName) > 0.7) {
        paths.push(path);
      }
    });
    
    return paths;
  }
  
  private traverseObject(
    obj: any,
    currentPath: string,
    callback: (path: string, value: any, key: string) => void
  ): void {
    if (Array.isArray(obj)) {
      callback(`${currentPath}[*]`, obj, '');
      obj.forEach((item, index) => {
        this.traverseObject(item, `${currentPath}[${index}]`, callback);
      });
    } else if (typeof obj === 'object' && obj !== null) {
      Object.keys(obj).forEach(key => {
        const path = currentPath ? `${currentPath}.${key}` : key;
        callback(path, obj[key], key);
        this.traverseObject(obj[key], path, callback);
      });
    }
  }
  
  private keySimilarity(key1: string, key2: string): number {
    // Levenshtein distance similarity
    const longer = key1.length > key2.length ? key1 : key2;
    const shorter = key1.length > key2.length ? key2 : key1;
    
    if (longer.length === 0) return 1.0;
    
    const distance = this.levenshteinDistance(longer, shorter);
    return (longer.length - distance) / longer.length;
  }
  
  private levenshteinDistance(str1: string, str2: string): number {
    const matrix: number[][] = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  }
  
  private scoreMatch(path: string, templateField: TemplateFieldMapping): number {
    let score = 0;
    
    // Exact data type match
    // (Would need actual value inspection in production)
    score += 0.3;
    
    // Path depth similarity
    const pathDepth = path.split('.').length;
    if (pathDepth === 2 || pathDepth === 3) {
      score += 0.2;
    }
    
    // Key name similarity (already checked in findCandidatePaths)
    score += 0.5;
    
    return Math.min(score, 1.0);
  }
  
  private generateSuggestions(
    mappings: FieldMapping[],
    template: DiagramTemplate
  ): string[] {
    const suggestions: string[] = [];
    
    const lowConfidence = mappings.filter(m => m.confidence < 0.7);
    if (lowConfidence.length > 0) {
      suggestions.push(
        `Review ${lowConfidence.length} field mapping(s) with low confidence`
      );
    }
    
    const unmapped = template.fieldMappings.filter(
      tf => !mappings.some(m => m.templateField === tf.templateField)
    );
    if (unmapped.length > 0) {
      suggestions.push(
        `${unmapped.length} required field(s) could not be auto-mapped`
      );
    }
    
    return suggestions;
  }
}

interface PathMatch {
  path: string;
  confidence: number;
}

interface FieldMapping {
  templateField: string;
  jsonPath: string;
  confidence: number;
}

interface MappingResult {
  mappings: FieldMapping[];
  confidence: number;
  suggestions: string[];
}
```

**Deliverables:**
- [ ] Auto-mapping algorithm complete
- [ ] Field similarity scoring working
- [ ] Mapping suggestions generated

#### Day 5: Mapping UI & Validation

**Mapping Modal UI:**
```typescript
export class MappingModal {
  show(autoMappingResult: MappingResult, template: DiagramTemplate): void {
    const modal = document.createElement('div');
    modal.className = 'mapping-modal';
    modal.innerHTML = `
      <div class="modal-overlay"></div>
      <div class="modal-content">
        <h2>Field Mapping</h2>
        <p class="confidence-badge ${this.getConfidenceClass(autoMappingResult.confidence)}">
          Auto-mapping confidence: ${Math.round(autoMappingResult.confidence * 100)}%
        </p>
        
        ${autoMappingResult.suggestions.length > 0 ? `
          <div class="suggestions">
            <h3>Suggestions:</h3>
            <ul>
              ${autoMappingResult.suggestions.map(s => `<li>${s}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        
        <table class="mapping-table">
          <thead>
            <tr>
              <th>Template Field</th>
              <th>JSON Path</th>
              <th>Confidence</th>
              <th>Preview</th>
            </tr>
          </thead>
          <tbody>
            ${this.renderMappingRows(autoMappingResult, template)}
          </tbody>
        </table>
        
        <div class="modal-actions">
          <button class="btn-secondary" id="cancel-mapping">Cancel</button>
          <button class="btn-primary" id="confirm-mapping">Generate Diagram</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    this.attachModalListeners(modal);
  }
  
  private renderMappingRows(result: MappingResult, template: DiagramTemplate): string {
    return template.fieldMappings.map(tf => {
      const mapping = result.mappings.find(m => m.templateField === tf.templateField);
      
      return `
        <tr>
          <td>
            <strong>${tf.templateField}</strong>
            ${tf.required ? '<span class="required">*</span>' : ''}
          </td>
          <td>
            <input 
              type="text" 
              class="jsonpath-input"
              value="${mapping?.jsonPath || ''}"
              data-field="${tf.templateField}"
              placeholder="$.path.to.field"
            />
          </td>
          <td>
            <span class="confidence ${this.getConfidenceClass(mapping?.confidence || 0)}">
              ${mapping ? Math.round(mapping.confidence * 100) + '%' : '-'}
            </span>
          </td>
          <td>
            <button class="btn-preview-data" data-field="${tf.templateField}">
              Preview
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }
  
  private getConfidenceClass(confidence: number): string {
    if (confidence >= 0.8) return 'high';
    if (confidence >= 0.5) return 'medium';
    return 'low';
  }
  
  private attachModalListeners(modal: HTMLElement): void {
    modal.querySelector('#cancel-mapping')?.addEventListener('click', () => {
      modal.remove();
    });
    
    modal.querySelector('#confirm-mapping')?.addEventListener('click', () => {
      this.confirmMapping(modal);
    });
  }
  
  private confirmMapping(modal: HTMLElement): void {
    const mappings: any = {};
    
    modal.querySelectorAll('.jsonpath-input').forEach(input => {
      const field = (input as HTMLInputElement).dataset.field!;
      const path = (input as HTMLInputElement).value;
      if (path) {
        mappings[field] = path;
      }
    });
    
    parent.postMessage({
      pluginMessage: {
        type: 'mapping-confirmed',
        mappings
      }
    }, '*');
    
    modal.remove();
  }
}
```

**Deliverables:**
- [ ] Mapping modal UI complete
- [ ] Manual path editing functional
- [ ] Data preview working

---

## 4. Week 5-6: Polish & Advanced Features

### Week 5: Customization System

#### Day 1-3: Customization UI Implementation

Based on the comprehensive customization spec in PRD section 4.1.5, implement:

1. **Tabbed Customization Panel:**
   - Styling tab: Color picker, shape selector, typography controls
   - Layout tab: Algorithm selector, spacing sliders, alignment options
   - Mapping tab: JSONPath editor, field transformation rules
   - Export tab: Format selector, pre-export processing options

2. **Live Preview System:**
   - Real-time diagram preview as customizations change
   - Debounced updates (300ms) to prevent performance issues

3. **Preset Management:**
   - Save current customizations as named preset
   - Load saved presets with one click
   - Export/import preset JSON files

**Deliverables:**
- [ ] All customization UI components built
- [ ] Live preview functional
- [ ] Preset system working

#### Day 4-5: Performance Optimization

**Optimization Areas:**
1. **Large Dataset Handling:**
   - Implement virtual scrolling for 100+ node diagrams
   - Progressive rendering (render visible area first)
   - Canvas optimization (use FigJam's viewport culling)

2. **Memory Management:**
   - LRU cache for templates (max 50 entries)
   - Lazy loading of template thumbnails
   - Cleanup unused diagram data after generation

3. **JSON Parsing:**
   - Stream parsing for files >5MB
   - Web Worker offloading for parsing >2MB files

**Performance Targets:**
- Parse 10MB JSON: <5 seconds
- Generate 100-node diagram: <10 seconds
- UI responsiveness: 60fps during generation
- Memory usage: <500MB for 100-node diagram

**Deliverables:**
- [ ] Performance benchmarks met
- [ ] Memory profiling complete
- [ ] Large dataset testing passed

---

### Week 6: Testing & Documentation

#### Day 1-2: Comprehensive Testing

**Unit Tests:**
```bash
npm test -- --coverage
# Target: 90%+ coverage
```

**Integration Tests:**
- Test full workflow: Upload JSON → Select template → Auto-map → Generate → Export
- Test all 8 UX template types
- Test all 5 export formats

**End-to-End Tests:**
```typescript
// tests/e2e/full-workflow.test.ts
describe('Full Plugin Workflow', () => {
  test('user flow generation end-to-end', async () => {
    // 1. Upload JSON
    await uploadJSON(userFlowData);
    
    // 2. Select template
    await selectTemplate('user-flow-basic');
    
    // 3. Confirm auto-mapping
    await confirmMapping();
    
    // 4. Verify diagram generated
    const nodes = await getGeneratedNodes();
    expect(nodes.length).toBeGreaterThan(0);
    
    // 5. Export as JSON
    const exported = await exportDiagram('json');
    expect(exported).toMatchObject(userFlowData);
  });
});
```

**Deliverables:**
- [ ] 90%+ unit test coverage
- [ ] All integration tests passing
- [ ] E2E tests for critical paths

#### Day 3-4: User Documentation

**Create:**
1. **README.md** - Installation, quick start, basic usage
2. **USER_GUIDE.md** - Comprehensive user manual with screenshots
3. **DEVELOPER_GUIDE.md** - Architecture, extension points, contribution guide
4. **TEMPLATE_CREATION_GUIDE.md** - How to create custom templates
5. **API_REFERENCE.md** - Complete API documentation

**Deliverables:**
- [ ] All documentation files created
- [ ] Screenshots and diagrams included
- [ ] Code examples tested

#### Day 5: Final QA & Bug Fixes

**QA Checklist:**
- [ ] Test on macOS and Windows
- [ ] Test with Figma Desktop App (required)
- [ ] Test all 8 template types with real data
- [ ] Test all 5 export formats
- [ ] Test customization persistence
- [ ] Test error handling and recovery
- [ ] Accessibility audit (keyboard nav, screen readers)
- [ ] Performance validation

**Deliverables:**
- [ ] All QA issues resolved
- [ ] Bug fix log documented
- [ ] Release candidate ready

---

## 5. Week 7-8: Deployment & Launch

### Week 7: Private Community Deployment

#### Day 1-2: Plugin Packaging

**manifest.json Configuration:**
```json
{
  "name": "FigJam JSON Diagram Builder",
  "id": "figjam-json-diagrams",
  "api": "1.0.0",
  "main": "code.js",
  "ui": "ui.html",
  "editorType": ["figjam"],
  "permissions": [
    "activeusers"
  ],
  "capabilities": [],
  "menu": [
    {
      "name": "Open JSON Diagram Builder",
      "command": "open"
    }
  ]
}
```

**Build Process:**
```bash
# 1. Clean build
npm run clean

# 2. Production build
npm run build:prod

# 3. Package plugin
npm run package

# Output: figjam-json-diagrams.zip
```

**Deliverables:**
- [ ] Plugin packaged correctly
- [ ] manifest.json validated
- [ ] Build process documented

#### Day 3-4: Figma Community Submission

**Submission Checklist:**
1. [ ] Plugin icon (256x256, PNG)
2. [ ] Cover image (1920x960, PNG)
3. [ ] 3-5 screenshot images
4. [ ] Plugin description (max 500 chars)
5. [ ] Detailed description with features list
6. [ ] Tags: UX Design, Diagrams, JSON, Automation
7. [ ] Privacy: Set to "Private - Only people with link"

**Community Page Content:**
```markdown
# FigJam JSON Diagram Builder

Transform JSON data into beautiful UX diagrams instantly.

## Features
✨ 8 Professional UX Templates
📤 Bidirectional JSON ↔ Diagram Conversion
🎨 Full Material Design 3 Customization
📊 Export to 5 Formats (JSON, YAML, XML, CSV, Markdown)
🚀 Auto-Mapping AI Suggestions

## Perfect For
- UX Designers creating user flows
- Researchers visualizing journey maps
- Information Architects building sitemaps
- Service Designers mapping blueprints

## How It Works
1. Upload your JSON file
2. Select a UX template
3. Review auto-mapped fields
4. Generate beautiful diagram
5. Export back to JSON or other formats
```

**Deliverables:**
- [ ] Community page live (private)
- [ ] All assets uploaded
- [ ] Share link obtained

#### Day 5: Beta Testing

**Beta Test Plan:**
1. Share private link with 5-10 beta testers
2. Collect feedback via Google Form
3. Monitor usage analytics
4. Track bug reports

**Feedback Areas:**
- Ease of use (1-5 rating)
- Template quality (1-5 rating)
- Performance satisfaction (1-5 rating)
- Feature requests (open-ended)
- Bug reports (structured form)

**Deliverables:**
- [ ] Beta testing complete
- [ ] Feedback collected and analyzed
- [ ] Critical issues resolved

---

### Week 8: Launch & Support

#### Day 1-2: Launch Preparation

**Pre-Launch Checklist:**
- [ ] All beta feedback addressed
- [ ] Final performance validation
- [ ] Documentation review complete
- [ ] Support channel set up (email/Slack)
- [ ] Analytics tracking configured
- [ ] Backup & rollback plan ready

**Launch Communications:**
1. Announcement email to target users
2. Post in relevant design communities
3. Demo video (3-5 minutes)
4. Blog post with use cases

**Deliverables:**
- [ ] Launch materials ready
- [ ] Support infrastructure in place
- [ ] Rollback plan tested

#### Day 3-5: Launch & Monitoring

**Launch Day:**
1. Publish plugin to Figma Community (keep private)
2. Send announcement communications
3. Monitor error logs and user feedback
4. Provide rapid support for early issues

**Monitoring Dashboard:**
- Active users (daily/weekly)
- JSON files processed
- Templates used (breakdown by type)
- Export formats used
- Error rate
- Average processing time

**Success Metrics (First Week):**
- 20+ active users
- 100+ diagrams generated
- <5% error rate
- Average 4+ star feedback

**Deliverables:**
- [ ] Plugin launched successfully
- [ ] Monitoring active
- [ ] User support provided
- [ ] Launch retrospective completed

---

## 6. Post-Launch: Iteration & Improvement

### Ongoing Tasks

**Weekly:**
- Monitor analytics and user feedback
- Respond to support requests (24-hour SLA)
- Review error logs and crash reports

**Monthly:**
- Analyze usage patterns
- Prioritize feature requests
- Plan next iteration
- Update documentation

**Quarterly:**
- Performance optimization review
- Template library expansion
- User survey (NPS score)
- Roadmap planning

---

## Completion Checklist

### Phase 1 Complete When:
- [ ] All 8 weeks implemented
- [ ] 90%+ test coverage achieved
- [ ] All documentation complete
- [ ] Plugin deployed to Figma Community (private)
- [ ] Beta testing successful
- [ ] Launch metrics met

### Ready for Phase 2 (AI Features) When:
- [ ] 100+ active users
- [ ] User feedback score 4.5+
- [ ] Stable error rate <2%
- [ ] Core feature adoption >80%

---

**End of Phase 1 Implementation Guide**
