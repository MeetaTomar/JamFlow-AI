# Technical Architecture Document
## FigJam JSON Diagram Builder Plugin

**Version:** 1.0  
**Date:** November 3, 2025  
**Status:** Phase 1 Architecture

---

## 1. System Architecture Overview

### 1.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      FigJam Desktop App                      │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              Plugin Sandbox Environment                 │ │
│  │                                                          │ │
│  │  ┌──────────────┐         ┌──────────────────────┐    │ │
│  │  │   UI Layer   │◄────────┤   Main Thread        │    │ │
│  │  │  (ui.html)   │         │   (code.ts)          │    │ │
│  │  │              │         │                      │    │ │
│  │  │  - Template  │  Post   │  - Plugin Logic      │    │ │
│  │  │    Gallery   │ Message │  - FigJam API Calls  │    │ │
│  │  │  - Upload UI │◄───────►│  - State Management  │    │ │
│  │  │  - Mapping   │         │  - Data Processing   │    │ │
│  │  │  - Progress  │         │                      │    │ │
│  │  └──────────────┘         └──────┬───────────────┘    │ │
│  │                                   │                     │ │
│  │                          ┌────────▼────────────┐       │ │
│  │                          │   Web Worker        │       │ │
│  │                          │   (worker.ts)       │       │ │
│  │                          │                     │       │ │
│  │                          │  - JSON Parsing     │       │ │
│  │                          │  - Heavy Compute    │       │ │
│  │                          │  - Layout Calc      │       │ │
│  │                          └─────────────────────┘       │ │
│  └──────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
         │                                    ▲
         │ FigJam Plugin API                 │
         ▼                                    │
┌─────────────────────────────────────────────────────────────┐
│                    FigJam Canvas API                         │
│  - Create Nodes    - Style Elements    - Manage Selection   │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 Component Breakdown

#### **UI Layer (ui.html + ui.ts)**
- **Purpose**: User interface rendering and interaction handling
- **Technology**: HTML5, CSS3 (Material Design), TypeScript
- **Responsibilities**:
  - Render template gallery and file upload interface
  - Handle user interactions (clicks, drags, form inputs)
  - Display progress and feedback
  - Communicate with main thread via postMessage

#### **Main Thread (code.ts)**
- **Purpose**: Plugin orchestration and FigJam API interaction
- **Technology**: TypeScript
- **Responsibilities**:
  - Initialize plugin and load resources
  - Receive messages from UI layer
  - Coordinate data processing with Web Worker
  - Execute FigJam API calls to create/modify nodes
  - Manage plugin state and persistence

#### **Web Worker (worker.ts)**
- **Purpose**: Heavy computation without blocking UI
- **Technology**: TypeScript (Web Worker API)
- **Responsibilities**:
  - Parse and validate large JSON files
  - Compute layout algorithms
  - Process template mappings
  - Return processed data to main thread

---

## 2. Data Flow Architecture

### 2.1 Template-Based Generation Flow

```
User Action                UI Layer              Main Thread           Web Worker           FigJam API
    │                         │                      │                     │                    │
    │ Select Template         │                      │                     │                    │
    ├────────────────────────►│                      │                     │                    │
    │                         │ Load Template        │                     │                    │
    │                         ├─────────────────────►│                     │                    │
    │                         │                      │ Fetch Template      │                    │
    │                         │                      │ from IndexedDB      │                    │
    │                         │◄─────────────────────┤                     │                    │
    │                         │ Display Template     │                     │                    │
    │                         │ Preview              │                     │                    │
    │                         │                      │                     │                    │
    │ Upload JSON File        │                      │                     │                    │
    ├────────────────────────►│                      │                     │                    │
    │                         │ Validate File        │                     │                    │
    │                         │ (size, type)         │                     │                    │
    │                         │                      │                     │                    │
    │                         │ Send for Processing  │                     │                    │
    │                         ├─────────────────────►│                     │                    │
    │                         │                      │ Forward to Worker   │                    │
    │                         │                      ├────────────────────►│                    │
    │                         │                      │                     │ Parse JSON         │
    │                         │                      │                     │ Validate Schema    │
    │                         │                      │                     │ Analyze Structure  │
    │                         │                      │◄────────────────────┤                    │
    │                         │                      │ Parsed Data         │                    │
    │                         │                      │                     │                    │
    │                         │◄─────────────────────┤                     │                    │
    │                         │ Show Preview         │                     │                    │
    │                         │                      │                     │                    │
    │ Confirm Generation      │                      │                     │                    │
    ├────────────────────────►│                      │                     │                    │
    │                         │ Generate Request     │                     │                    │
    │                         ├─────────────────────►│                     │                    │
    │                         │                      │ Compute Mapping     │                    │
    │                         │                      ├────────────────────►│                    │
    │                         │                      │                     │ Auto-map Fields    │
    │                         │                      │                     │ Calculate Layout   │
    │                         │                      │◄────────────────────┤                    │
    │                         │                      │ Layout Data         │                    │
    │                         │                      │                     │                    │
    │                         │                      │ Create Nodes        │                    │
    │                         │                      ├────────────────────────────────────────►│
    │                         │                      │                     │                    │ createSticky()
    │                         │                      │                     │                    │ createConnector()
    │                         │                      │                     │                    │ createText()
    │                         │                      │◄────────────────────────────────────────┤
    │                         │                      │ Node IDs            │                    │
    │                         │◄─────────────────────┤                     │                    │
    │                         │ Success + Stats      │                     │                    │
    │◄────────────────────────┤                     │                     │                    │
    │ Show Success            │                      │                     │                    │
```

### 2.2 State Management

```typescript
// Global Plugin State
interface PluginState {
  // User Session
  session: {
    userId: string;
    sessionId: string;
    startTime: number;
    lastActivity: number;
  };
  
  // Current Workflow
  workflow: {
    mode: 'template' | 'custom';
    selectedTemplate?: TemplateMetadata;
    uploadedFile?: FileMetadata;
    mappingState?: MappingState;
    generationProgress?: GenerationProgress;
  };
  
  // Preferences
  preferences: {
    theme: 'light' | 'dark' | 'system';
    language: string;
    recentTemplates: string[];
    favoriteTemplates: string[];
    defaultExportFormat: 'json' | 'yaml' | 'xml';
  };
  
  // Cache
  cache: {
    templates: Map<string, DiagramTemplate>;
    parsedJSON: Map<string, ParsedJSON>;
    layoutCache: Map<string, LayoutResult>;
  };
  
  // Performance Monitoring
  metrics: {
    operationTimes: Map<string, number[]>;
    errorCounts: Map<string, number>;
    memoryUsage: number[];
  };
}
```

---

## 3. Module Architecture

### 3.1 Core Modules

#### **JSON Parser Module**
```typescript
// Location: src/services/JSONParser.ts

export class JSONParser {
  private worker: Worker;
  
  constructor() {
    this.worker = new Worker('worker.js');
  }
  
  async parse(fileContent: string): Promise<ParseResult> {
    // Validate file size
    if (fileContent.length > 10 * 1024 * 1024) {
      return this.parseWithStreaming(fileContent);
    }
    
    // Send to worker for parsing
    return new Promise((resolve, reject) => {
      this.worker.postMessage({
        type: 'PARSE_JSON',
        payload: fileContent
      });
      
      this.worker.onmessage = (e) => {
        if (e.data.type === 'PARSE_SUCCESS') {
          resolve(e.data.result);
        } else {
          reject(e.data.error);
        }
      };
    });
  }
  
  private parseWithStreaming(content: string): Promise<ParseResult> {
    // Implement streaming parser for large files
    // Use incremental JSON parsing
  }
  
  validateStructure(json: any): ValidationResult {
    // Implement JSON schema validation
    // Check for common patterns
    // Return validation errors and warnings
  }
}
```

#### **Template Manager Module**
```typescript
// Location: src/services/TemplateManager.ts

export class TemplateManager {
  private db: IDBDatabase;
  private cache: Map<string, DiagramTemplate>;
  
  async initialize(): Promise<void> {
    // Initialize IndexedDB for template storage
    this.db = await this.openDatabase();
    await this.loadBuiltInTemplates();
  }
  
  async loadTemplate(templateId: string): Promise<DiagramTemplate> {
    // Check cache first
    if (this.cache.has(templateId)) {
      return this.cache.get(templateId)!;
    }
    
    // Load from IndexedDB
    const template = await this.getFromDB(templateId);
    this.cache.set(templateId, template);
    return template;
  }
  
  async matchTemplate(jsonStructure: JSONStructure): Promise<TemplateSuggestion[]> {
    // Analyze JSON structure
    const analysis = this.analyzeStructure(jsonStructure);
    
    // Get all templates
    const templates = await this.getAllTemplates();
    
    // Score each template for compatibility
    return templates
      .map(template => ({
        template,
        score: this.calculateCompatibilityScore(analysis, template),
        confidence: this.calculateConfidence(analysis, template)
      }))
      .filter(s => s.score > 0.5)
      .sort((a, b) => b.score - a.score);
  }
  
  async createCustomTemplate(
    name: string,
    basedOn: DiagramTemplate,
    customizations: TemplateCustomization
  ): Promise<DiagramTemplate> {
    // Create new template from existing one
    // Apply customizations
    // Validate and save to IndexedDB
  }
}
```

#### **Diagram Generator Module**
```typescript
// Location: src/services/DiagramGenerator.ts

export class DiagramGenerator {
  async generateFromTemplate(
    template: DiagramTemplate,
    jsonData: any,
    mapping: FieldMapping[]
  ): Promise<GenerationResult> {
    
    // 1. Extract data based on mapping
    const extractedData = this.extractData(jsonData, mapping);
    
    // 2. Calculate layout
    const layout = await this.calculateLayout(template, extractedData);
    
    // 3. Create FigJam nodes
    const nodes = await this.createNodes(layout);
    
    // 4. Create connections
    const connections = await this.createConnections(layout, nodes);
    
    // 5. Apply styling
    await this.applyStyles(nodes, template.styling);
    
    return {
      nodeIds: nodes.map(n => n.id),
      connectionIds: connections.map(c => c.id),
      statistics: this.calculateStatistics(nodes, connections)
    };
  }
  
  private async calculateLayout(
    template: DiagramTemplate,
    data: ExtractedData
  ): Promise<LayoutResult> {
    // Use layout algorithm based on template type
    switch (template.layout.algorithm) {
      case 'hierarchical':
        return this.hierarchicalLayout(data);
      case 'force-directed':
        return this.forceDirectedLayout(data);
      case 'grid':
        return this.gridLayout(data);
      default:
        return this.autoLayout(data);
    }
  }
  
  private async createNodes(layout: LayoutResult): Promise<SceneNode[]> {
    const nodes: SceneNode[] = [];
    
    for (const nodeData of layout.nodes) {
      let node: SceneNode;
      
      switch (nodeData.type) {
        case 'sticky':
          node = figma.createSticky();
          node.x = nodeData.position.x;
          node.y = nodeData.position.y;
          (node as StickyNode).text.characters = nodeData.content;
          break;
          
        case 'shape':
          node = figma.createShapeWithText();
          node.x = nodeData.position.x;
          node.y = nodeData.position.y;
          // Apply shape-specific properties
          break;
          
        case 'text':
          node = figma.createText();
          await figma.loadFontAsync({ family: "Roboto", style: "Regular" });
          node.x = nodeData.position.x;
          node.y = nodeData.position.y;
          (node as TextNode).characters = nodeData.content;
          break;
      }
      
      nodes.push(node);
      figma.currentPage.appendChild(node);
    }
    
    return nodes;
  }
}
```

#### **Export Service Module**

```typescript
class ExportService {
  /**
   * Multi-format export supporting JSON, YAML, XML, CSV, and Markdown
   */
  async exportDiagram(
    data: any,
    format: 'json' | 'yaml' | 'xml' | 'csv' | 'markdown',
    options: ExportOptions
  ): Promise<ExportResult> {
    switch (format) {
      case 'json':
        return this.exportJSON(data, options);
      case 'yaml':
        return this.exportYAML(data, options);
      case 'xml':
        return this.exportXML(data, options);
      case 'csv':
        return this.exportCSV(data, options);
      case 'markdown':
        return this.exportMarkdown(data, options);
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * JSON Export (Primary Format)
   */
  private exportJSON(data: any, options: ExportOptions): ExportResult {
    const processedData = this.preprocessData(data, options);
    
    let jsonString: string;
    if (options.jsonOptions?.prettyPrint) {
      const indent = options.jsonOptions?.indentSize || 2;
      jsonString = JSON.stringify(
        processedData,
        null,
        indent
      );
    } else {
      jsonString = JSON.stringify(processedData);
    }
    
    // Sort keys alphabetically if requested
    if (options.jsonOptions?.sortKeys) {
      jsonString = JSON.stringify(
        this.sortObjectKeys(processedData),
        null,
        options.jsonOptions?.indentSize || 2
      );
    }
    
    return {
      content: jsonString,
      mimeType: 'application/json',
      extension: '.json',
      encoding: 'utf-8'
    };
  }

  /**
   * YAML Export
   */
  private exportYAML(data: any, options: ExportOptions): ExportResult {
    const processedData = this.preprocessData(data, options);
    const indent = options.yamlOptions?.indentSize || 2;
    const includeDocMarkers = options.yamlOptions?.includeDocumentMarkers ?? true;
    
    let yamlString = this.objectToYAML(processedData, 0, indent);
    
    // Add document markers (--- at start, ... at end)
    if (includeDocMarkers) {
      yamlString = `---\n${yamlString}...\n`;
    }
    
    return {
      content: yamlString,
      mimeType: 'application/x-yaml',
      extension: '.yaml',
      encoding: 'utf-8'
    };
  }

  /**
   * XML Export
   */
  private exportXML(data: any, options: ExportOptions): ExportResult {
    const processedData = this.preprocessData(data, options);
    const rootElement = options.xmlOptions?.rootElementName || 'diagram';
    const useAttributes = options.xmlOptions?.useAttributes ?? false;
    
    let xmlString = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xmlString += this.objectToXML(
      processedData,
      rootElement,
      0,
      useAttributes
    );
    
    return {
      content: xmlString,
      mimeType: 'application/xml',
      extension: '.xml',
      encoding: 'utf-8'
    };
  }

  /**
   * CSV Export (for tabular diagram data)
   */
  private exportCSV(data: any, options: ExportOptions): ExportResult {
    const processedData = this.preprocessData(data, options);
    const delimiter = options.csvOptions?.delimiter || ',';
    const includeHeaders = options.csvOptions?.includeHeaders ?? true;
    const quoteStrategy = options.csvOptions?.quoteStrategy || 'minimal';
    
    // Flatten nested data for tabular format
    const flattenedData = this.flattenForCSV(processedData);
    
    let csvString = '';
    
    // Add headers
    if (includeHeaders && flattenedData.length > 0) {
      const headers = Object.keys(flattenedData[0]);
      csvString += headers
        .map(h => this.escapeCSVValue(h, delimiter, quoteStrategy))
        .join(delimiter) + '\n';
    }
    
    // Add data rows
    flattenedData.forEach(row => {
      const values = Object.values(row).map(val =>
        this.escapeCSVValue(String(val), delimiter, quoteStrategy)
      );
      csvString += values.join(delimiter) + '\n';
    });
    
    return {
      content: csvString,
      mimeType: 'text/csv',
      extension: '.csv',
      encoding: 'utf-8'
    };
  }

  /**
   * Markdown Export (for documentation)
   */
  private exportMarkdown(data: any, options: ExportOptions): ExportResult {
    const processedData = this.preprocessData(data, options);
    const tableFormat = options.markdownOptions?.tableFormat || 'github';
    const headingLevel = options.markdownOptions?.headingLevel || 1;
    const codeBlockSyntax = options.markdownOptions?.codeBlockSyntax || 'json';
    
    let markdown = '';
    
    // Add title if provided
    if (processedData.title || processedData.name) {
      markdown += `${'#'.repeat(headingLevel)} ${processedData.title || processedData.name}\n\n`;
    }
    
    // Add description if provided
    if (processedData.description) {
      markdown += `${processedData.description}\n\n`;
    }
    
    // Convert data to markdown tables or lists
    markdown += this.dataToMarkdown(
      processedData,
      headingLevel + 1,
      tableFormat
    );
    
    // Add code block with full data structure
    if (options.markdownOptions?.includeRawData) {
      markdown += `\n${'#'.repeat(headingLevel + 1)} Raw Data\n\n`;
      markdown += `\`\`\`${codeBlockSyntax}\n`;
      markdown += JSON.stringify(processedData, null, 2);
      markdown += '\n```\n';
    }
    
    return {
      content: markdown,
      mimeType: 'text/markdown',
      extension: '.md',
      encoding: 'utf-8'
    };
  }

  /**
   * Pre-process data before export
   */
  private preprocessData(data: any, options: ExportOptions): any {
    let processed = { ...data };
    
    // Apply field transformations
    if (options.transformations?.fieldNames) {
      processed = this.transformFieldNames(
        processed,
        options.transformations.fieldNames
      );
    }
    
    // Flatten or nest structure
    if (options.transformations?.flatten) {
      processed = this.flattenObject(processed);
    } else if (options.transformations?.nest) {
      processed = this.nestObject(processed, options.transformations.nest);
    }
    
    // Include/exclude metadata
    if (!options.includeMetadata) {
      delete processed.metadata;
      delete processed.created;
      delete processed.lastModified;
    }
    
    // Add custom properties
    if (options.customProperties) {
      processed = {
        ...processed,
        ...options.customProperties
      };
    }
    
    return processed;
  }

  /**
   * Helper: Convert object to YAML string
   */
  private objectToYAML(
    obj: any,
    depth: number,
    indent: number
  ): string {
    const spaces = ' '.repeat(depth * indent);
    let yaml = '';
    
    if (Array.isArray(obj)) {
      obj.forEach(item => {
        yaml += `${spaces}- `;
        if (typeof item === 'object' && item !== null) {
          yaml += '\n' + this.objectToYAML(item, depth + 1, indent);
        } else {
          yaml += this.yamlValue(item) + '\n';
        }
      });
    } else if (typeof obj === 'object' && obj !== null) {
      Object.keys(obj).forEach(key => {
        const value = obj[key];
        yaml += `${spaces}${key}:`;
        
        if (Array.isArray(value) || (typeof value === 'object' && value !== null)) {
          yaml += '\n' + this.objectToYAML(value, depth + 1, indent);
        } else {
          yaml += ' ' + this.yamlValue(value) + '\n';
        }
      });
    }
    
    return yaml;
  }

  /**
   * Helper: Convert object to XML string
   */
  private objectToXML(
    obj: any,
    tagName: string,
    depth: number,
    useAttributes: boolean
  ): string {
    const indent = '  '.repeat(depth);
    let xml = '';
    
    if (Array.isArray(obj)) {
      obj.forEach(item => {
        xml += this.objectToXML(item, tagName + 'Item', depth, useAttributes);
      });
    } else if (typeof obj === 'object' && obj !== null) {
      xml += `${indent}<${tagName}`;
      
      // Add attributes if using attribute strategy
      if (useAttributes) {
        const primitives = Object.keys(obj).filter(
          k => typeof obj[k] !== 'object' && obj[k] !== null
        );
        primitives.forEach(key => {
          xml += ` ${key}="${this.escapeXML(String(obj[key]))}"`;
        });
      }
      
      xml += '>\n';
      
      // Add child elements
      Object.keys(obj).forEach(key => {
        const value = obj[key];
        if (useAttributes && typeof value !== 'object') {
          // Already added as attribute
          return;
        }
        
        if (Array.isArray(value) || (typeof value === 'object' && value !== null)) {
          xml += this.objectToXML(value, key, depth + 1, useAttributes);
        } else {
          xml += `${indent}  <${key}>${this.escapeXML(String(value))}</${key}>\n`;
        }
      });
      
      xml += `${indent}</${tagName}>\n`;
    } else {
      xml += `${indent}<${tagName}>${this.escapeXML(String(obj))}</${tagName}>\n`;
    }
    
    return xml;
  }

  /**
   * Helper: Flatten nested object for CSV
   */
  private flattenForCSV(data: any): any[] {
    // Extract array data for tabular format
    if (Array.isArray(data)) {
      return data.map(item => this.flattenObject(item));
    }
    
    // Find first array property
    for (const key of Object.keys(data)) {
      if (Array.isArray(data[key])) {
        return data[key].map((item: any) => this.flattenObject(item));
      }
    }
    
    // No arrays found, return single row
    return [this.flattenObject(data)];
  }

  /**
   * Helper: Flatten nested object
   */
  private flattenObject(obj: any, prefix: string = ''): any {
    const flattened: any = {};
    
    Object.keys(obj).forEach(key => {
      const value = obj[key];
      const newKey = prefix ? `${prefix}.${key}` : key;
      
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        Object.assign(flattened, this.flattenObject(value, newKey));
      } else if (Array.isArray(value)) {
        flattened[newKey] = value.join(', ');
      } else {
        flattened[newKey] = value;
      }
    });
    
    return flattened;
  }

  /**
   * Helper: Escape CSV value based on strategy
   */
  private escapeCSVValue(
    value: string,
    delimiter: string,
    strategy: 'minimal' | 'always' | 'non-numeric'
  ): string {
    const needsQuotes =
      value.includes(delimiter) ||
      value.includes('"') ||
      value.includes('\n') ||
      value.includes('\r');
    
    const shouldQuote =
      strategy === 'always' ||
      (strategy === 'minimal' && needsQuotes) ||
      (strategy === 'non-numeric' && isNaN(Number(value)));
    
    if (shouldQuote) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    
    return value;
  }

  /**
   * Helper: Convert data to Markdown format
   */
  private dataToMarkdown(
    data: any,
    headingLevel: number,
    tableFormat: string
  ): string {
    let markdown = '';
    
    // Handle arrays as tables
    if (Array.isArray(data)) {
      markdown += this.arrayToMarkdownTable(data, tableFormat);
    } else if (typeof data === 'object' && data !== null) {
      Object.keys(data).forEach(key => {
        const value = data[key];
        
        if (Array.isArray(value)) {
          markdown += `${'#'.repeat(headingLevel)} ${key}\n\n`;
          markdown += this.arrayToMarkdownTable(value, tableFormat);
          markdown += '\n';
        } else if (typeof value === 'object' && value !== null) {
          markdown += `${'#'.repeat(headingLevel)} ${key}\n\n`;
          markdown += this.dataToMarkdown(value, headingLevel + 1, tableFormat);
        } else {
          markdown += `- **${key}**: ${value}\n`;
        }
      });
    }
    
    return markdown;
  }

  /**
   * Helper: Convert array to Markdown table
   */
  private arrayToMarkdownTable(arr: any[], format: string): string {
    if (arr.length === 0) return '';
    
    const headers = Object.keys(arr[0]);
    let table = '';
    
    // Header row
    table += '| ' + headers.join(' | ') + ' |\n';
    
    // Separator row
    table += '| ' + headers.map(() => '---').join(' | ') + ' |\n';
    
    // Data rows
    arr.forEach(row => {
      const values = headers.map(h => String(row[h] || ''));
      table += '| ' + values.join(' | ') + ' |\n';
    });
    
    return table + '\n';
  }

  private escapeXML(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  private yamlValue(val: any): string {
    if (typeof val === 'string') {
      // Quote strings with special characters
      if (val.includes(':') || val.includes('#') || val.includes('\n')) {
        return `"${val.replace(/"/g, '\\"')}"`;
      }
      return val;
    }
    return String(val);
  }

  private sortObjectKeys(obj: any): any {
    if (Array.isArray(obj)) {
      return obj.map(item => this.sortObjectKeys(item));
    } else if (typeof obj === 'object' && obj !== null) {
      return Object.keys(obj)
        .sort()
        .reduce((sorted: any, key) => {
          sorted[key] = this.sortObjectKeys(obj[key]);
          return sorted;
        }, {});
    }
    return obj;
  }

  private transformFieldNames(obj: any, mapping: Record<string, string>): any {
    // Recursively transform field names based on mapping
    const transformed: any = Array.isArray(obj) ? [] : {};
    
    Object.keys(obj).forEach(key => {
      const newKey = mapping[key] || key;
      const value = obj[key];
      
      if (typeof value === 'object' && value !== null) {
        transformed[newKey] = this.transformFieldNames(value, mapping);
      } else {
        transformed[newKey] = value;
      }
    });
    
    return transformed;
  }

  private nestObject(obj: any, config: any): any {
    // Transform flat structure into nested structure
    // Implementation depends on specific nesting rules
    return obj; // Placeholder
  }
}

// Export options interface
interface ExportOptions {
  includeMetadata?: boolean;
  transformations?: {
    fieldNames?: Record<string, string>;
    flatten?: boolean;
    nest?: any;
  };
  customProperties?: Record<string, any>;
  jsonOptions?: {
    prettyPrint?: boolean;
    indentSize?: number;
    sortKeys?: boolean;
  };
  yamlOptions?: {
    indentSize?: number;
    includeDocumentMarkers?: boolean;
  };
  xmlOptions?: {
    rootElementName?: string;
    useAttributes?: boolean;
  };
  csvOptions?: {
    delimiter?: string;
    includeHeaders?: boolean;
    quoteStrategy?: 'minimal' | 'always' | 'non-numeric';
  };
  markdownOptions?: {
    tableFormat?: 'github' | 'grid' | 'simple';
    headingLevel?: number;
    codeBlockSyntax?: string;
    includeRawData?: boolean;
  };
}

interface ExportResult {
  content: string;
  mimeType: string;
  extension: string;
  encoding: string;
}
```

### 3.2 UI Components Architecture

#### **Component Hierarchy**
```
App
├── Header
│   ├── Logo
│   ├── VersionBadge
│   └── HelpButton
├── NavigationTabs
│   ├── TemplatesTab
│   ├── CustomTab
│   ├── ExportTab
│   └── SettingsTab
├── ContentArea
│   ├── TemplateGallery (when Templates tab active)
│   │   ├── SearchBar
│   │   ├── CategoryFilter
│   │   └── TemplateGrid
│   │       └── TemplateCard[]
│   ├── CustomGenerationView (when Custom tab active)
│   │   ├── FileUpload
│   │   ├── StyleSelector
│   │   └── GenerateButton
│   ├── ExportView (when Export tab active)
│   │   ├── SelectionInfo
│   │   ├── ExportOptions
│   │   └── DownloadButton
│   └── SettingsView (when Settings tab active)
│       ├── PreferencesForm
│       └── AboutSection
├── MappingModal (conditional)
│   ├── MappingTable
│   ├── AutoMapButton
│   └── ConfirmButton
└── ProgressOverlay (conditional)
    ├── ProgressBar
    ├── StatusText
    └── CancelButton
```

---

## 4. Data Storage Architecture

### 4.1 IndexedDB Schema

```typescript
// Database: FigJamJSONBuilder
// Version: 1

interface IndexedDBSchema {
  // Object Store: templates
  templates: {
    key: string; // template ID
    value: {
      id: string;
      name: string;
      description: string;
      category: string;
      data: DiagramTemplate;
      metadata: {
        builtIn: boolean;
        createdAt: number;
        updatedAt: number;
        usageCount: number;
        lastUsed: number;
      };
    };
    indexes: {
      category: string;
      builtIn: boolean;
      lastUsed: number;
    };
  };
  
  // Object Store: preferences
  preferences: {
    key: string; // preference key
    value: any;
  };
  
  // Object Store: sessions
  sessions: {
    key: string; // session ID
    value: {
      id: string;
      startTime: number;
      endTime?: number;
      actions: UserAction[];
      state: Partial<PluginState>;
    };
  };
  
  // Object Store: cache
  cache: {
    key: string; // cache key
    value: {
      data: any;
      timestamp: number;
      expiresAt: number;
    };
    indexes: {
      expiresAt: number;
    };
  };
}
```

### 4.2 Storage Operations

```typescript
export class StorageService {
  private db: IDBDatabase;
  
  async saveTemplate(template: DiagramTemplate): Promise<void> {
    const tx = this.db.transaction(['templates'], 'readwrite');
    const store = tx.objectStore('templates');
    
    await store.put({
      id: template.id,
      name: template.name,
      description: template.description,
      category: template.category,
      data: template,
      metadata: {
        builtIn: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        usageCount: 0,
        lastUsed: Date.now()
      }
    });
    
    await tx.complete;
  }
  
  async getRecentTemplates(limit: number = 5): Promise<DiagramTemplate[]> {
    const tx = this.db.transaction(['templates'], 'readonly');
    const store = tx.objectStore('templates');
    const index = store.index('lastUsed');
    
    const templates: DiagramTemplate[] = [];
    let cursor = await index.openCursor(null, 'prev');
    let count = 0;
    
    while (cursor && count < limit) {
      templates.push(cursor.value.data);
      cursor = await cursor.continue();
      count++;
    }
    
    return templates;
  }
}
```

---

## 5. Performance Architecture

### 5.1 Optimization Strategies

#### **Lazy Loading**
```typescript
// Only load templates when needed
class TemplateLoader {
  private loaded = new Set<string>();
  
  async loadOnDemand(templateId: string): Promise<DiagramTemplate> {
    if (this.loaded.has(templateId)) {
      return this.getFromCache(templateId);
    }
    
    const template = await this.fetchTemplate(templateId);
    this.loaded.add(templateId);
    return template;
  }
}
```

#### **Virtual Scrolling for Template Gallery**
```typescript
// Render only visible templates
class VirtualScroller {
  private visibleRange: { start: number; end: number };
  private itemHeight = 200;
  
  calculateVisibleItems(scrollTop: number, containerHeight: number): number[] {
    const start = Math.floor(scrollTop / this.itemHeight);
    const end = Math.ceil((scrollTop + containerHeight) / this.itemHeight);
    
    return Array.from(
      { length: end - start },
      (_, i) => start + i
    );
  }
}
```

#### **Memoization**
```typescript
// Cache expensive computations
class LayoutCache {
  private cache = new Map<string, LayoutResult>();
  
  getOrCompute(
    key: string,
    computeFn: () => LayoutResult
  ): LayoutResult {
    if (this.cache.has(key)) {
      return this.cache.get(key)!;
    }
    
    const result = computeFn();
    this.cache.set(key, result);
    return result;
  }
}
```

### 5.2 Memory Management

```typescript
class MemoryManager {
  private maxCacheSize = 50 * 1024 * 1024; // 50MB
  private currentSize = 0;
  
  addToCache(key: string, data: any): void {
    const size = this.estimateSize(data);
    
    if (this.currentSize + size > this.maxCacheSize) {
      this.evictLRU();
    }
    
    this.cache.set(key, { data, size, lastAccess: Date.now() });
    this.currentSize += size;
  }
  
  private evictLRU(): void {
    // Remove least recently used items
    const sorted = Array.from(this.cache.entries())
      .sort((a, b) => a[1].lastAccess - b[1].lastAccess);
    
    for (const [key, entry] of sorted) {
      this.cache.delete(key);
      this.currentSize -= entry.size;
      
      if (this.currentSize < this.maxCacheSize * 0.7) {
        break;
      }
    }
  }
}
```

---

## 6. Error Handling Architecture

### 6.1 Error Hierarchy

```typescript
// Base error class
class PluginError extends Error {
  constructor(
    message: string,
    public code: string,
    public severity: 'low' | 'medium' | 'high' | 'critical',
    public recoverable: boolean,
    public userMessage: string
  ) {
    super(message);
    this.name = 'PluginError';
  }
}

// Specific error types
class JSONParseError extends PluginError {
  constructor(message: string, public line?: number, public column?: number) {
    super(
      message,
      'JSON_PARSE_ERROR',
      'high',
      true,
      'Invalid JSON format. Please check your file.'
    );
  }
}

class TemplateMappingError extends PluginError {
  constructor(message: string, public unmappedFields: string[]) {
    super(
      message,
      'TEMPLATE_MAPPING_ERROR',
      'medium',
      true,
      'Some fields could not be mapped. Please review the mapping.'
    );
  }
}

class FigJamAPIError extends PluginError {
  constructor(message: string, public apiMethod: string) {
    super(
      message,
      'FIGJAM_API_ERROR',
      'critical',
      false,
      'An error occurred while creating the diagram. Please try again.'
    );
  }
}
```

### 6.2 Error Recovery Strategy

```typescript
class ErrorRecoveryService {
  async handleError(error: PluginError): Promise<RecoveryResult> {
    // Log error
    this.logError(error);
    
    // Display user-friendly message
    this.showUserMessage(error);
    
    // Attempt recovery if possible
    if (error.recoverable) {
      return this.attemptRecovery(error);
    }
    
    // Graceful degradation
    return this.degradeGracefully(error);
  }
  
  private async attemptRecovery(error: PluginError): Promise<RecoveryResult> {
    switch (error.code) {
      case 'JSON_PARSE_ERROR':
        return this.suggestJSONCorrection();
      
      case 'TEMPLATE_MAPPING_ERROR':
        return this.provideMappingAssistance();
      
      default:
        return { recovered: false };
    }
  }
}
```

---

## 7. Security Architecture

### 7.1 Input Sanitization

```typescript
class SecurityService {
  sanitizeJSONInput(input: string): string {
    // Remove potential XSS vectors
    input = input.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    
    // Limit depth to prevent stack overflow
    const parsed = JSON.parse(input);
    if (this.getDepth(parsed) > 50) {
      throw new Error('JSON structure too deep');
    }
    
    return input;
  }
  
  private getDepth(obj: any, depth: number = 0): number {
    if (depth > 50) return depth;
    
    if (typeof obj !== 'object' || obj === null) {
      return depth;
    }
    
    let maxDepth = depth;
    for (const value of Object.values(obj)) {
      maxDepth = Math.max(maxDepth, this.getDepth(value, depth + 1));
    }
    
    return maxDepth;
  }
}
```

---

## 8. Testing Architecture

### 8.1 Test Structure

```
tests/
├── unit/
│   ├── services/
│   │   ├── JSONParser.test.ts
│   │   ├── TemplateManager.test.ts
│   │   └── DiagramGenerator.test.ts
│   └── utils/
│       ├── validation.test.ts
│       └── layout.test.ts
├── integration/
│   ├── template-generation.test.ts
│   ├── export.test.ts
│   └── error-handling.test.ts
├── e2e/
│   ├── complete-workflow.test.ts
│   └── edge-cases.test.ts
└── fixtures/
    ├── sample-json/
    └── templates/
```

---

## 9. Build & Deployment Architecture

### 9.1 Build Pipeline

```typescript
// webpack.config.js or build configuration
module.exports = {
  entry: {
    code: './src/code.ts',
    ui: './src/ui.ts',
    worker: './src/worker.ts'
  },
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].js'
  },
  // ... other configuration
};
```

This architecture provides a solid foundation for implementation. However, I need to create additional documents for complete implementation coverage.
