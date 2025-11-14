/**
 * Core type definitions for FigJam JSON Diagram Builder Plugin
 * Based on API_SPECIFICATIONS.md and DATA_SCHEMAS.md
 */

// ============================================================================
// Template System Types
// ============================================================================

export type TemplateCategory =
  | 'user-flow'
  | 'task-flow'
  | 'information-architecture'
  | 'service-blueprint'
  | 'experience-map'
  | 'wireflow'
  | 'ecosystem-map'
  | 'mental-model'
  | 'custom';

export type LayoutAlgorithm = 'hierarchical' | 'grid' | 'force-directed' | 'manual';

export type DataType = 'string' | 'number' | 'boolean' | 'array' | 'object';

export interface DiagramTemplate {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  thumbnail: string;
  layout: LayoutConfiguration;
  fieldMappings: TemplateFieldMapping[];
  styling: TemplateStyling;
  compatibility: CompatibilityPattern[];
  version: string;
  author: string;
  created: string;
  lastModified: string;
}

export interface LayoutConfiguration {
  algorithm: LayoutAlgorithm;
  parameters: LayoutParameters;
  spacing: SpacingConfiguration;
  alignment: AlignmentConfiguration;
}

export interface LayoutParameters {
  maxDepth?: number;
  iterations?: number;
  springTension?: number;
  repulsionForce?: number;
  maxNodesPerRow?: number;
  [key: string]: any;
}

export interface SpacingConfiguration {
  horizontal: number;
  vertical: number;
  padding: number;
}

export interface AlignmentConfiguration {
  horizontal: 'left' | 'center' | 'right' | 'justify';
  vertical: 'top' | 'middle' | 'bottom' | 'distribute';
}

export interface TemplateFieldMapping {
  templateField: string;
  jsonPath: string;
  dataType: DataType;
  required: boolean;
  defaultValue?: any;
  validation?: ValidationRule[];
}

export interface ValidationRule {
  type: 'enum' | 'range' | 'pattern' | 'length';
  value: any;
  message: string;
}

export interface TemplateStyling {
  nodes: {
    default: NodeStyle;
    byType?: Record<string, NodeStyle>;
    byField?: Record<string, Record<string, NodeStyle>>;
  };
  connections: {
    default: ConnectionStyle;
    byType?: Record<string, ConnectionStyle>;
  };
  colors: ColorPalette;
  typography: Typography;
}

export interface NodeStyle {
  shape: 'rectangle' | 'circle' | 'diamond' | 'sticky' | 'custom';
  fill: string;
  stroke: string;
  strokeWidth: number;
  strokeDashArray?: number[];
  cornerRadius?: number;
  width?: number;
  height?: number;
  padding: number;
  textColor: string;
  fontSize: number;
  fontWeight: 'normal' | 'medium' | 'bold';
}

export interface ConnectionStyle {
  stroke: string;
  strokeWidth: number;
  strokeDashArray?: number[];
  arrow: 'none' | 'end' | 'start' | 'both';
  routing: 'direct' | 'orthogonal' | 'curved' | 'manual';
}

export interface ColorPalette {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  border: string;
}

export interface Typography {
  fontFamily: string;
  baseFontSize: number;
  headingScale: number;
  lineHeight: number;
}

export interface CompatibilityPattern {
  description: string;
  requiredKeys: string[];
  optionalKeys?: string[];
  patterns: KeyPattern[];
}

export interface KeyPattern {
  key: string;
  pattern: {
    type: 'array' | 'object' | 'primitive';
    dataType?: DataType;
    items?: any;
    properties?: any;
  };
}

// ============================================================================
// JSON Parser Types
// ============================================================================

export interface ParseResult {
  success: boolean;
  data?: any;
  analysis?: StructureAnalysis;
  error?: ParseError;
  processingTime: number;
  memoryUsed: number;
}

export interface StructureAnalysis {
  depth: number;
  totalKeys: number;
  arrayCount: number;
  objectCount: number;
  patterns: DetectedPattern[];
  recommendedTemplates: string[];
}

export interface DetectedPattern {
  type: TemplateCategory;
  confidence: number;
  evidence: string[];
}

export interface ParseError {
  message: string;
  code: string;
  suggestions: string[];
}

// ============================================================================
// Diagram Generation Types
// ============================================================================

export interface GenerationResult {
  success: boolean;
  nodes?: any[]; // FigJam nodes (StickyNode, ConnectorNode, etc.)
  connections?: any[]; // FigJam connector nodes
  metadata?: GenerationMetadata;
  error?: string;
}

export interface GenerationMetadata {
  nodeCount: number;
  connectionCount: number;
  processingTime?: number;
  templateUsed?: string;
}

export interface MappedData {
  fields: Record<string, MappedField>;
}

export interface MappedField {
  value: any;
  dataType: DataType;
  required: boolean;
}

export interface Position {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Connection {
  from: number;
  to: number;
  type?: string;
}

export interface LayoutResult {
  positions: Position[];
  connections: Connection[];
}

export interface NodeConfig {
  position: { x: number; y: number };
  size: { width: number; height: number };
  style: NodeStyle;
  content: string;
  type?: string;
}

// ============================================================================
// Export Types
// ============================================================================

export type ExportFormat = 'json' | 'yaml' | 'xml' | 'csv' | 'markdown';

export interface ExportOptions {
  includeMetadata?: boolean;
  transformations?: {
    fieldNames?: Record<string, string>;
    flatten?: boolean;
    nest?: any;
  };
  customProperties?: Record<string, any>;
  jsonOptions?: JSONExportOptions;
  yamlOptions?: YAMLExportOptions;
  xmlOptions?: XMLExportOptions;
  csvOptions?: CSVExportOptions;
  markdownOptions?: MarkdownExportOptions;
}

export interface JSONExportOptions {
  prettyPrint?: boolean;
  indentSize?: number;
  sortKeys?: boolean;
}

export interface YAMLExportOptions {
  indentSize?: number;
  includeDocumentMarkers?: boolean;
}

export interface XMLExportOptions {
  rootElementName?: string;
  useAttributes?: boolean;
}

export interface CSVExportOptions {
  delimiter?: string;
  includeHeaders?: boolean;
  quoteStrategy?: 'minimal' | 'always' | 'non-numeric';
}

export interface MarkdownExportOptions {
  tableFormat?: 'github' | 'grid' | 'simple';
  headingLevel?: number;
  codeBlockSyntax?: string;
  includeRawData?: boolean;
}

export interface ExportResult {
  content: string;
  mimeType: string;
  extension: string;
  encoding: string;
}

// ============================================================================
// Storage Types
// ============================================================================

export interface TemplateStore {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  data: DiagramTemplate;
  metadata: {
    builtIn: boolean;
    createdAt: number;
    updatedAt: number;
    version: string;
    usageCount: number;
  };
}

export interface PreferenceStore {
  id: string;
  userId?: string;
  preferences: {
    defaultTemplate?: string;
    favoriteTemplates: string[];
    recentTemplates: string[];
    customColors: string[];
    defaultExportFormat: ExportFormat;
    autoSave: boolean;
    theme: 'light' | 'dark' | 'auto';
  };
  lastUpdated: number;
}

export interface SessionStore {
  id: string;
  sessionId: string;
  currentTemplate?: string;
  uploadedData?: any;
  mappingState?: any;
  generatedNodes?: string[];
  timestamp: number;
}

export interface CacheStore {
  key: string;
  value: any;
  timestamp: number;
  ttl: number;
}

// ============================================================================
// UI Message Types
// ============================================================================

export type MessageType =
  | 'get-templates'
  | 'templates-loaded'
  | 'template-selected'
  | 'upload-json'
  | 'json-uploaded'
  | 'parse-json'
  | 'json-parsed'
  | 'mapping-confirmed'
  | 'generate-diagram'
  | 'diagram-generated'
  | 'export-diagram'
  | 'export-ready'
  | 'save-template'
  | 'template-saved'
  | 'cancel'
  | 'error'
  | 'progress-update';

export interface PluginMessage {
  type: MessageType;
  [key: string]: any;
}

// ============================================================================
// Auto-Mapping Types
// ============================================================================

export interface MappingResult {
  mappings: FieldMapping[];
  confidence: number;
  suggestions: string[];
}

export interface FieldMapping {
  templateField: string;
  jsonPath: string;
  confidence: number;
}

export interface PathMatch {
  path: string;
  confidence: number;
}

// ============================================================================
// Customization Types
// ============================================================================

export interface CustomizationPreset {
  id: string;
  name: string;
  description: string;
  colors?: Partial<ColorPalette>;
  shapes?: Record<string, Partial<NodeStyle>>;
  layout?: Partial<LayoutConfiguration>;
  fieldMappings?: Record<string, string>;
  exportOptions?: Partial<ExportOptions>;
  createdAt: number;
  updatedAt: number;
}
