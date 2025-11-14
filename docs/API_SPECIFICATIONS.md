# API & Interface Specifications
## FigJam JSON Diagram Builder Plugin

**Version:** 1.0  
**Date:** November 3, 2025

---

## Table of Contents
1. [Core Interfaces](#1-core-interfaces)
2. [Template System API](#2-template-system-api)
3. [JSON Processing API](#3-json-processing-api)
4. [FigJam Integration API](#4-figjam-integration-api)
5. [Storage API](#5-storage-api)
6. [Message Passing Protocol](#6-message-passing-protocol)

---

## 1. Core Interfaces

### 1.1 Template Interfaces

```typescript
/**
 * Main template structure for diagram generation
 */
interface DiagramTemplate {
  /** Unique identifier */
  id: string;
  
  /** Human-readable name */
  name: string;
  
  /** Detailed description of template purpose */
  description: string;
  
  /** Category for organization */
  category: TemplateCategory;
  
  /** Preview image URL or data URI */
  thumbnail: string;
  
  /** Layout configuration */
  layout: TemplateLayout;
  
  /** Field mapping definitions */
  fieldMappings: TemplateFieldMapping[];
  
  /** Visual styling rules */
  styling: TemplateStyle;
  
  /** JSON structure compatibility patterns */
  compatibility: JSONStructurePattern[];
  
  /** Semantic version */
  version: string;
  
  /** Author information */
  author: string;
  
  /** Creation timestamp */
  created: Date;
  
  /** Last modification timestamp */
  lastModified: Date;
  
  /** Optional metadata */
  metadata?: Record<string, any>;
}

/**
 * Template categories
 */
type TemplateCategory = 
  | 'user-flow'           // User navigation paths and decision trees
  | 'task-flow'           // Step-by-step task sequences
  | 'information-architecture'  // Site maps, navigation hierarchies
  | 'service-blueprint'   // Front-stage/back-stage service interactions
  | 'experience-map'      // User journeys and emotional arcs
  | 'wireflow'            // Screen flows with interface previews
  | 'ecosystem-map'       // Stakeholder and platform relationships
  | 'mental-model'        // User cognitive structures
  | 'custom';             // User-defined templates

/**
 * Layout configuration for template
 */
interface TemplateLayout {
  /** Layout algorithm to use */
  algorithm: LayoutAlgorithm;
  
  /** Algorithm-specific parameters */
  parameters: LayoutParameters;
  
  /** Node spacing configuration */
  spacing: {
    horizontal: number;
    vertical: number;
    padding: number;
  };
  
  /** Alignment preferences */
  alignment: {
    horizontal: 'left' | 'center' | 'right';
    vertical: 'top' | 'middle' | 'bottom';
  };
}

type LayoutAlgorithm = 
  | 'hierarchical'    // Top-down tree structure
  | 'force-directed'  // Physics-based layout
  | 'grid'            // Grid-based placement
  | 'circular'        // Circular arrangement
  | 'manual';         // User-defined positions

interface LayoutParameters {
  /** Max nodes per row (grid layout) */
  maxNodesPerRow?: number;
  
  /** Tree depth limit (hierarchical) */
  maxDepth?: number;
  
  /** Spring tension (force-directed) */
  springTension?: number;
  
  /** Repulsion force (force-directed) */
  repulsionForce?: number;
  
  /** Iteration count for optimization */
  iterations?: number;
}

/**
 * Field mapping between JSON and template
 */
interface TemplateFieldMapping {
  /** Field identifier in template */
  templateField: string;
  
  /** JSONPath expression to extract value */
  jsonPath: string;
  
  /** Expected data type */
  dataType: DataType;
  
  /** Whether field is required */
  required: boolean;
  
  /** Default value if not found */
  defaultValue?: any;
  
  /** Transformation function name */
  transform?: string;
  
  /** Validation rules */
  validation?: ValidationRule[];
}

type DataType = 
  | 'string'
  | 'number'
  | 'boolean'
  | 'object'
  | 'array'
  | 'date'
  | 'null';

interface ValidationRule {
  type: 'required' | 'minLength' | 'maxLength' | 'pattern' | 'range' | 'enum';
  value: any;
  message: string;
}

/**
 * Styling configuration for template
 */
interface TemplateStyle {
  /** Node styling rules */
  nodes: {
    default: NodeStyle;
    byType?: Record<string, NodeStyle>;
    byField?: Record<string, NodeStyle>;
  };
  
  /** Connection styling rules */
  connections: {
    default: ConnectionStyle;
    byType?: Record<string, ConnectionStyle>;
  };
  
  /** Color scheme */
  colors: ColorScheme;
  
  /** Typography settings */
  typography: TypographySettings;
}

interface NodeStyle {
  /** Node shape type */
  shape: 'sticky' | 'rectangle' | 'circle' | 'diamond' | 'text';
  
  /** Background color */
  fill: string;
  
  /** Border color */
  stroke: string;
  
  /** Border width */
  strokeWidth: number;
  
  /** Corner radius (for rectangles) */
  cornerRadius?: number;
  
  /** Width (auto if not specified) */
  width?: number;
  
  /** Height (auto if not specified) */
  height?: number;
  
  /** Padding inside node */
  padding: number;
  
  /** Text color */
  textColor: string;
  
  /** Font size */
  fontSize: number;
  
  /** Font weight */
  fontWeight: 'normal' | 'medium' | 'bold';
}

interface ConnectionStyle {
  /** Line color */
  stroke: string;
  
  /** Line width */
  strokeWidth: number;
  
  /** Line style */
  strokeDashArray?: number[];
  
  /** Arrow style */
  arrow: 'none' | 'start' | 'end' | 'both';
  
  /** Connection routing */
  routing: 'direct' | 'orthogonal' | 'curved';
}

interface ColorScheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  border: string;
}

interface TypographySettings {
  fontFamily: string;
  baseFontSize: number;
  headingScale: number;
  lineHeight: number;
}

/**
 * JSON structure pattern for compatibility checking
 */
interface JSONStructurePattern {
  /** Pattern description */
  description: string;
  
  /** Required top-level keys */
  requiredKeys: string[];
  
  /** Optional top-level keys */
  optionalKeys?: string[];
  
  /** Expected structure patterns */
  patterns: {
    key: string;
    pattern: StructurePattern;
  }[];
}

type StructurePattern = 
  | { type: 'object'; properties?: Record<string, StructurePattern> }
  | { type: 'array'; items?: StructurePattern }
  | { type: 'primitive'; dataType: DataType };
```

### 1.2 JSON Processing Interfaces

```typescript
/**
 * Result of JSON parsing operation
 */
interface ParseResult {
  /** Parse success status */
  success: boolean;
  
  /** Parsed data if successful */
  data?: any;
  
  /** Parse error if failed */
  error?: ParseError;
  
  /** Structural analysis */
  analysis?: StructureAnalysis;
  
  /** Processing time in ms */
  processingTime: number;
  
  /** Memory used in bytes */
  memoryUsed: number;
}

interface ParseError {
  /** Error message */
  message: string;
  
  /** Error code */
  code: string;
  
  /** Line number if applicable */
  line?: number;
  
  /** Column number if applicable */
  column?: number;
  
  /** Suggested fixes */
  suggestions?: string[];
}

interface StructureAnalysis {
  /** Total depth of nested objects */
  depth: number;
  
  /** Total number of keys/properties */
  totalKeys: number;
  
  /** Number of arrays */
  arrayCount: number;
  
  /** Number of objects */
  objectCount: number;
  
  /** Detected patterns */
  patterns: DetectedPattern[];
  
  /** Recommended templates */
  recommendedTemplates: string[];
}

interface DetectedPattern {
  /** Pattern type */
  type: 'api-spec' | 'database-schema' | 'config-file' | 'data-collection' | 'other';
  
  /** Confidence score 0-1 */
  confidence: number;
  
  /** Supporting evidence */
  evidence: string[];
}
```

### 1.3 Diagram Generation Interfaces

```typescript
/**
 * Input for diagram generation
 */
interface GenerationRequest {
  /** Template to use */
  template: DiagramTemplate;
  
  /** JSON data to visualize */
  jsonData: any;
  
  /** Field mappings (if overriding template) */
  customMappings?: FieldMapping[];
  
  /** Generation options */
  options?: GenerationOptions;
}

interface FieldMapping {
  /** Source JSON path */
  source: string;
  
  /** Target template field */
  target: string;
  
  /** Optional transformation */
  transform?: (value: any) => any;
}

interface GenerationOptions {
  /** Include labels */
  includeLabels: boolean;
  
  /** Auto-zoom to fit */
  autoZoom: boolean;
  
  /** Position offset */
  offset?: { x: number; y: number };
  
  /** Scale factor */
  scale?: number;
  
  /** Generate incrementally */
  progressive?: boolean;
  
  /** Max nodes to create */
  maxNodes?: number;
}

/**
 * Result of diagram generation
 */
interface GenerationResult {
  /** Success status */
  success: boolean;
  
  /** Created node IDs */
  nodeIds: string[];
  
  /** Created connection IDs */
  connectionIds: string[];
  
  /** Generation statistics */
  statistics: GenerationStatistics;
  
  /** Any warnings */
  warnings?: string[];
  
  /** Error if failed */
  error?: GenerationError;
}

interface GenerationStatistics {
  /** Total nodes created */
  nodesCreated: number;
  
  /** Total connections created */
  connectionsCreated: number;
  
  /** Processing time in ms */
  processingTime: number;
  
  /** Memory used in bytes */
  memoryUsed: number;
  
  /** Layout time in ms */
  layoutTime: number;
  
  /** Render time in ms */
  renderTime: number;
}

interface GenerationError {
  message: string;
  code: string;
  phase: 'parsing' | 'mapping' | 'layout' | 'rendering';
  recoverable: boolean;
}
```

---

## 2. Template System API

### 2.1 TemplateManager Class

```typescript
class TemplateManager {
  /**
   * Initialize template manager
   */
  async initialize(): Promise<void>;
  
  /**
   * Load a specific template
   * @param templateId - Template identifier
   * @returns Template data
   */
  async loadTemplate(templateId: string): Promise<DiagramTemplate>;
  
  /**
   * Get all available templates
   * @param category - Optional category filter
   * @returns Array of templates
   */
  async getAllTemplates(category?: TemplateCategory): Promise<DiagramTemplate[]>;
  
  /**
   * Search templates
   * @param query - Search query
   * @returns Matching templates
   */
  async searchTemplates(query: string): Promise<DiagramTemplate[]>;
  
  /**
   * Suggest templates for JSON structure
   * @param jsonStructure - Parsed JSON data
   * @returns Template suggestions with scores
   */
  async suggestTemplates(jsonStructure: any): Promise<TemplateSuggestion[]>;
  
  /**
   * Save custom template
   * @param template - Template to save
   * @returns Saved template with ID
   */
  async saveTemplate(template: DiagramTemplate): Promise<DiagramTemplate>;
  
  /**
   * Delete template
   * @param templateId - Template to delete
   */
  async deleteTemplate(templateId: string): Promise<void>;
  
  /**
   * Validate template
   * @param template - Template to validate
   * @returns Validation result
   */
  validateTemplate(template: DiagramTemplate): ValidationResult;
  
  /**
   * Get template usage statistics
   * @param templateId - Template identifier
   * @returns Usage statistics
   */
  async getTemplateStats(templateId: string): Promise<TemplateStats>;
}

interface TemplateSuggestion {
  template: DiagramTemplate;
  score: number;
  confidence: number;
  reasons: string[];
}

interface TemplateStats {
  usageCount: number;
  lastUsed: Date;
  averageRating: number;
  totalRatings: number;
}

interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

interface ValidationError {
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

type ValidationWarning = ValidationError;
```

---

## 3. JSON Processing API

### 3.1 JSONParser Class

```typescript
class JSONParser {
  /**
   * Parse JSON string
   * @param content - JSON string
   * @returns Parse result
   */
  async parse(content: string): Promise<ParseResult>;
  
  /**
   * Validate JSON structure
   * @param data - Parsed JSON data
   * @param schema - Optional JSON schema
   * @returns Validation result
   */
  validateStructure(data: any, schema?: JSONSchema): ValidationResult;
  
  /**
   * Analyze JSON structure
   * @param data - Parsed JSON data
   * @returns Structure analysis
   */
  analyzeStructure(data: any): StructureAnalysis;
  
  /**
   * Extract values using JSONPath
   * @param data - JSON data
   * @param path - JSONPath expression
   * @returns Extracted values
   */
  extractByPath(data: any, path: string): any[];
  
  /**
   * Sanitize JSON input
   * @param content - Raw input
   * @returns Sanitized content
   */
  sanitize(content: string): string;
}

interface JSONSchema {
  type: string;
  properties?: Record<string, JSONSchema>;
  required?: string[];
  items?: JSONSchema;
}
```

### 3.2 MappingEngine Class

```typescript
class MappingEngine {
  /**
   * Auto-map JSON fields to template
   * @param jsonData - Source JSON
   * @param template - Target template
   * @returns Suggested mappings
   */
  async autoMap(
    jsonData: any,
    template: DiagramTemplate
  ): Promise<AutoMappingResult>;
  
  /**
   * Validate field mappings
   * @param mappings - Mappings to validate
   * @param jsonData - Source data
   * @param template - Target template
   * @returns Validation result
   */
  validateMappings(
    mappings: FieldMapping[],
    jsonData: any,
    template: DiagramTemplate
  ): MappingValidationResult;
  
  /**
   * Apply mappings to extract data
   * @param jsonData - Source JSON
   * @param mappings - Field mappings
   * @returns Extracted and transformed data
   */
  applyMappings(
    jsonData: any,
    mappings: FieldMapping[]
  ): ExtractedData;
}

interface AutoMappingResult {
  mappings: FieldMapping[];
  confidence: number;
  unmappedFields: string[];
  suggestions: MappingSuggestion[];
}

interface MappingSuggestion {
  templateField: string;
  suggestedPath: string;
  confidence: number;
  reason: string;
}

interface MappingValidationResult {
  valid: boolean;
  issues: MappingIssue[];
}

interface MappingIssue {
  field: string;
  issue: 'missing' | 'type-mismatch' | 'validation-failed';
  message: string;
  severity: 'error' | 'warning';
}

interface ExtractedData {
  nodes: ExtractedNode[];
  connections: ExtractedConnection[];
  metadata: Record<string, any>;
}

interface ExtractedNode {
  id: string;
  type: string;
  data: Record<string, any>;
}

interface ExtractedConnection {
  id: string;
  from: string;
  to: string;
  type: string;
  data?: Record<string, any>;
}
```

---

## 4. FigJam Integration API

### 4.1 DiagramGenerator Class

```typescript
class DiagramGenerator {
  /**
   * Generate diagram from template
   * @param request - Generation request
   * @returns Generation result
   */
  async generate(request: GenerationRequest): Promise<GenerationResult>;
  
  /**
   * Calculate layout for nodes
   * @param template - Template with layout config
   * @param data - Extracted data
   * @returns Layout result
   */
  async calculateLayout(
    template: DiagramTemplate,
    data: ExtractedData
  ): Promise<LayoutResult>;
  
  /**
   * Create FigJam nodes
   * @param layout - Calculated layout
   * @param styling - Style configuration
   * @returns Created nodes
   */
  async createNodes(
    layout: LayoutResult,
    styling: TemplateStyle
  ): Promise<SceneNode[]>;
  
  /**
   * Create connections between nodes
   * @param connections - Connection definitions
   * @param nodes - Created nodes
   * @param styling - Style configuration
   * @returns Created connectors
   */
  async createConnections(
    connections: ExtractedConnection[],
    nodes: Map<string, SceneNode>,
    styling: TemplateStyle
  ): Promise<ConnectorNode[]>;
  
  /**
   * Apply styling to nodes
   * @param nodes - Nodes to style
   * @param styling - Style configuration
   */
  async applyStyles(
    nodes: SceneNode[],
    styling: TemplateStyle
  ): Promise<void>;
}

interface LayoutResult {
  nodes: LayoutNode[];
  connections: LayoutConnection[];
  bounds: { width: number; height: number };
}

interface LayoutNode {
  id: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  type: string;
  content: string;
  data: Record<string, any>;
}

interface LayoutConnection {
  id: string;
  from: string;
  to: string;
  type: string;
  points?: { x: number; y: number }[];
}
```

---

## 5. Storage API

### 5.1 StorageService Class

```typescript
class StorageService {
  /**
   * Initialize storage
   */
  async initialize(): Promise<void>;
  
  /**
   * Save template
   * @param template - Template to save
   */
  async saveTemplate(template: DiagramTemplate): Promise<void>;
  
  /**
   * Get template by ID
   * @param id - Template identifier
   * @returns Template data
   */
  async getTemplate(id: string): Promise<DiagramTemplate | null>;
  
  /**
   * Get all templates
   * @param filters - Optional filters
   * @returns Array of templates
   */
  async getAllTemplates(filters?: TemplateFilters): Promise<DiagramTemplate[]>;
  
  /**
   * Delete template
   * @param id - Template identifier
   */
  async deleteTemplate(id: string): Promise<void>;
  
  /**
   * Save user preference
   * @param key - Preference key
   * @param value - Preference value
   */
  async savePreference(key: string, value: any): Promise<void>;
  
  /**
   * Get user preference
   * @param key - Preference key
   * @returns Preference value
   */
  async getPreference(key: string): Promise<any>;
  
  /**
   * Clear cache
   */
  async clearCache(): Promise<void>;
}

interface TemplateFilters {
  category?: TemplateCategory;
  builtIn?: boolean;
  searchQuery?: string;
}
```

---

## 6. Message Passing Protocol

### 6.1 UI to Main Thread Messages

```typescript
// Message types from UI to Main Thread
type UIMessage = 
  | SelectTemplateMessage
  | UploadFileMessage
  | GenerateDiagramMessage
  | ExportDiagramMessage
  | SavePreferenceMessage;

interface SelectTemplateMessage {
  type: 'SELECT_TEMPLATE';
  payload: {
    templateId: string;
  };
}

interface UploadFileMessage {
  type: 'UPLOAD_FILE';
  payload: {
    fileName: string;
    fileContent: string;
    fileSize: number;
  };
}

interface GenerateDiagramMessage {
  type: 'GENERATE_DIAGRAM';
  payload: {
    templateId: string;
    jsonData: any;
    mappings?: FieldMapping[];
    options?: GenerationOptions;
  };
}

interface ExportDiagramMessage {
  type: 'EXPORT_DIAGRAM';
  payload: {
    nodeIds: string[];
    format: 'json' | 'yaml' | 'xml';
    includeMetadata: boolean;
  };
}

interface SavePreferenceMessage {
  type: 'SAVE_PREFERENCE';
  payload: {
    key: string;
    value: any;
  };
}
```

### 6.2 Main Thread to UI Messages

```typescript
// Message types from Main Thread to UI
type MainMessage = 
  | TemplateLoadedMessage
  | ParseProgressMessage
  | GenerationProgressMessage
  | GenerationCompleteMessage
  | ErrorMessage;

interface TemplateLoadedMessage {
  type: 'TEMPLATE_LOADED';
  payload: {
    template: DiagramTemplate;
  };
}

interface ParseProgressMessage {
  type: 'PARSE_PROGRESS';
  payload: {
    progress: number;
    status: string;
  };
}

interface GenerationProgressMessage {
  type: 'GENERATION_PROGRESS';
  payload: {
    progress: number;
    phase: 'parsing' | 'mapping' | 'layout' | 'rendering';
    status: string;
  };
}

interface GenerationCompleteMessage {
  type: 'GENERATION_COMPLETE';
  payload: {
    result: GenerationResult;
  };
}

interface ErrorMessage {
  type: 'ERROR';
  payload: {
    error: PluginError;
    context: string;
  };
}
```

---

## 7. Plugin Lifecycle API

```typescript
/**
 * Plugin main entry point
 */
interface PluginLifecycle {
  /**
   * Called when plugin is loaded
   */
  onLoad(): Promise<void>;
  
  /**
   * Called when plugin UI is shown
   */
  onShow(): Promise<void>;
  
  /**
   * Called when plugin is closed
   */
  onClose(): Promise<void>;
  
  /**
   * Called on plugin error
   */
  onError(error: Error): Promise<void>;
}

// Example implementation
class Plugin implements PluginLifecycle {
  async onLoad(): Promise<void> {
    // Initialize services
    await this.storageService.initialize();
    await this.templateManager.initialize();
    
    // Load user preferences
    await this.loadPreferences();
    
    // Show UI
    figma.showUI(__html__, { 
      width: 360, 
      height: 600 
    });
  }
  
  async onShow(): Promise<void> {
    // Send initial data to UI
    figma.ui.postMessage({
      type: 'INIT',
      payload: {
        templates: await this.templateManager.getAllTemplates(),
        preferences: this.preferences
      }
    });
  }
  
  async onClose(): Promise<void> {
    // Cleanup
    await this.saveState();
    figma.closePlugin();
  }
  
  async onError(error: Error): Promise<void> {
    // Log error
    console.error('Plugin error:', error);
    
    // Show user-friendly message
    figma.notify('An error occurred. Please try again.', { 
      error: true 
    });
  }
}
```

This API specification provides complete interfaces for implementation. Additional implementation guides coming next.
