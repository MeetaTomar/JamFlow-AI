/**
 * Centralized diagram styling system
 * Provides consistent, professional styling for all diagram types
 */

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface NodeStyle {
  fill: RGB;
  stroke: RGB;
  strokeWeight: number;
  cornerRadius?: number;
  textColor: RGB;
  fontSize: number;
  fontWeight?: number;
}

export interface ConnectorStyle {
  stroke: RGB;
  strokeWeight: number;
  opacity?: number;
}

export interface DiagramTypeStyles {
  // Node types
  start: NodeStyle;
  end: NodeStyle;
  process: NodeStyle;
  decision: NodeStyle;
  phase: NodeStyle;
  action: NodeStyle;
  touchpoint: NodeStyle;
  emotion: NodeStyle;
  
  // Emotion-specific
  emotionPositive: NodeStyle;
  emotionNeutral: NodeStyle;
  emotionNegative: NodeStyle;
  
  // Service blueprint layers
  customerAction: NodeStyle;
  frontstage: NodeStyle;
  backstage: NodeStyle;
  support: NodeStyle;
  
  // Connectors
  connector: ConnectorStyle;
  connectorLabel: ConnectorStyle;
  
  // Section backgrounds
  sectionBackground: RGB;
  alternateBackground: RGB;
}

/**
 * Material Design 3 inspired color palettes
 */
const Colors = {
  // Blue palette (Customer Journey - optimism, journey)
  blue: {
    50: { r: 0.93, g: 0.95, b: 0.98 },   // #EDF2FC
    100: { r: 0.82, g: 0.88, b: 0.96 },  // #D1E0F5
    200: { r: 0.64, g: 0.76, b: 0.91 },  // #A3C2E8
    300: { r: 0.40, g: 0.62, b: 0.85 },  // #669ED9
    400: { r: 0.26, g: 0.52, b: 0.80 },  // #4285CC
    500: { r: 0.16, g: 0.44, b: 0.75 },  // #2970BF
    600: { r: 0.12, g: 0.37, b: 0.66 },  // #1F5FA8
    700: { r: 0.09, g: 0.30, b: 0.56 },  // #174D8F
  },
  
  // Purple palette (Service Blueprint - structure, systems)
  purple: {
    50: { r: 0.96, g: 0.94, b: 0.98 },   // #F5F0FC
    100: { r: 0.89, g: 0.84, b: 0.96 },  // #E3D6F5
    200: { r: 0.78, g: 0.69, b: 0.91 },  // #C7B0E8
    300: { r: 0.64, g: 0.51, b: 0.85 },  // #A382D9
    400: { r: 0.53, g: 0.38, b: 0.80 },  // #8761CC
    500: { r: 0.45, g: 0.29, b: 0.75 },  // #734ABF
    600: { r: 0.38, g: 0.23, b: 0.66 },  // #613BA8
    700: { r: 0.31, g: 0.18, b: 0.56 },  // #4F2E8F
  },
  
  // Green palette (Experience Map - growth, emotions)
  green: {
    50: { r: 0.93, g: 0.97, b: 0.94 },   // #EDF8EF
    100: { r: 0.82, g: 0.93, b: 0.85 },  // #D1EDD9
    200: { r: 0.64, g: 0.87, b: 0.70 },  // #A3DEB3
    300: { r: 0.40, g: 0.78, b: 0.52 },  // #66C785
    400: { r: 0.26, g: 0.72, b: 0.42 },  // #42B86B
    500: { r: 0.16, g: 0.66, b: 0.35 },  // #29A85A
    600: { r: 0.12, g: 0.57, b: 0.30 },  // #1F914C
    700: { r: 0.09, g: 0.47, b: 0.25 },  // #17783F
  },
  
  // Orange palette (Emotions - warmth, energy)
  orange: {
    50: { r: 1.00, g: 0.96, b: 0.93 },   // #FFF5ED
    100: { r: 1.00, g: 0.90, b: 0.82 },  // #FFE5D1
    200: { r: 1.00, g: 0.80, b: 0.64 },  // #FFCCA3
    300: { r: 1.00, g: 0.67, b: 0.40 },  // #FFAB66
    400: { r: 1.00, g: 0.58, b: 0.26 },  // #FF9442
    500: { r: 0.96, g: 0.49, b: 0.16 },  // #F57D29
    600: { r: 0.85, g: 0.42, b: 0.12 },  // #D96B1F
    700: { r: 0.71, g: 0.35, b: 0.09 },  // #B55917
  },
  
  // Indigo palette (User Flow - logic, clarity)
  indigo: {
    50: { r: 0.93, g: 0.94, b: 0.98 },   // #EDF0FC
    100: { r: 0.82, g: 0.85, b: 0.96 },  // #D1D9F5
    200: { r: 0.64, g: 0.71, b: 0.91 },  // #A3B5E8
    300: { r: 0.40, g: 0.54, b: 0.85 },  // #668AD9
    400: { r: 0.26, g: 0.42, b: 0.80 },  // #426BCC
    500: { r: 0.16, g: 0.33, b: 0.75 },  // #2954BF
    600: { r: 0.12, g: 0.27, b: 0.66 },  // #1F45A8
    700: { r: 0.09, g: 0.22, b: 0.56 },  // #17388F
  },
  
  // Neutral grays
  gray: {
    50: { r: 0.98, g: 0.98, b: 0.98 },   // #FAFAFA
    100: { r: 0.96, g: 0.96, b: 0.96 },  // #F5F5F5
    200: { r: 0.93, g: 0.93, b: 0.93 },  // #EEEEEE
    300: { r: 0.88, g: 0.88, b: 0.88 },  // #E0E0E0
    400: { r: 0.74, g: 0.74, b: 0.74 },  // #BDBDBD
    500: { r: 0.62, g: 0.62, b: 0.62 },  // #9E9E9E
    600: { r: 0.46, g: 0.46, b: 0.46 },  // #757575
    700: { r: 0.38, g: 0.38, b: 0.38 },  // #616161
    800: { r: 0.26, g: 0.26, b: 0.26 },  // #424242
    900: { r: 0.13, g: 0.13, b: 0.13 },  // #212121
  },
  
  // Semantic colors from exported diagram
  success: { r: 0, g: 0.824, b: 0.706 },         // Teal/Green for opportunities
  warning: { r: 0.804, g: 0.443, b: 0.004 },     // Orange for questions/warnings
  error: { r: 0.804, g: 0, b: 0 },               // Red for pain points
  info: { r: 0, g: 0.4, b: 0.729 },              // Blue for actions
  momentOfTruth: { r: 0.776, g: 0, b: 0.784 },   // Purple for moments of truth
  
  // Text colors
  textPrimary: { r: 0.13, g: 0.13, b: 0.13 },      // #212121
  textSecondary: { r: 0.38, g: 0.38, b: 0.38 },    // #616161
  textLight: { r: 1.00, g: 1.00, b: 1.00 },        // #FFFFFF
};

/**
 * Customer Journey Map Styles
 * Blue palette - optimistic, clear journey progression
 */
export const customerJourneyStyles: DiagramTypeStyles = {
  start: {
    fill: Colors.blue[100],
    stroke: Colors.blue[600],
    strokeWeight: 2,
    cornerRadius: 8,
    textColor: Colors.textPrimary,
    fontSize: 14,
    fontWeight: 500,
  },
  end: {
    fill: Colors.blue[500],
    stroke: Colors.blue[700],
    strokeWeight: 2,
    cornerRadius: 8,
    textColor: Colors.textLight,
    fontSize: 14,
    fontWeight: 500,
  },
  process: {
    fill: Colors.blue[50],
    stroke: Colors.blue[400],
    strokeWeight: 2,
    textColor: Colors.textPrimary,
    fontSize: 13,
  },
  decision: {
    fill: Colors.blue[200],
    stroke: Colors.blue[600],
    strokeWeight: 2,
    textColor: Colors.textPrimary,
    fontSize: 13,
  },
  phase: {
    fill: Colors.blue[100],
    stroke: Colors.info,
    strokeWeight: 2,
    cornerRadius: 4,
    textColor: Colors.textPrimary,
    fontSize: 16,
    fontWeight: 600,
  },
  action: {
    fill: Colors.info,
    stroke: Colors.info,
    strokeWeight: 2,
    cornerRadius: 3,
    textColor: Colors.textLight,
    fontSize: 16,
  },
  touchpoint: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.warning,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.warning,
    fontSize: 12,
  },
  emotion: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.momentOfTruth,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.momentOfTruth,
    fontSize: 12,
  },
  emotionPositive: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.success,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.success,
    fontSize: 12,
  },
  emotionNeutral: {
    fill: Colors.gray[200],
    stroke: Colors.gray[600],
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.textPrimary,
    fontSize: 12,
  },
  emotionNegative: {
    fill: { r: 1, g: 0.854, b: 0.854 },
    stroke: Colors.error,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.error,
    fontSize: 12,
  },
  customerAction: {
    fill: Colors.info,
    stroke: Colors.info,
    strokeWeight: 2,
    cornerRadius: 3,
    textColor: Colors.textLight,
    fontSize: 16,
  },
  frontstage: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.success,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.success,
    fontSize: 12,
  },
  backstage: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.warning,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.warning,
    fontSize: 12,
  },
  support: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.momentOfTruth,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.momentOfTruth,
    fontSize: 12,
  },
  connector: {
    stroke: Colors.blue[400],
    strokeWeight: 2,
    opacity: 0.8,
  },
  connectorLabel: {
    stroke: Colors.blue[500],
    strokeWeight: 2,
    opacity: 0.9,
  },
  sectionBackground: Colors.blue[50],
  alternateBackground: { r: 1, g: 1, b: 1 },
};

/**
 * Service Blueprint Styles
 * Purple/gray palette - structured, systematic
 */
export const serviceBlueprintStyles: DiagramTypeStyles = {
  start: {
    fill: Colors.blue[100],
    stroke: Colors.info,
    strokeWeight: 2,
    cornerRadius: 8,
    textColor: Colors.textPrimary,
    fontSize: 14,
    fontWeight: 500,
  },
  end: {
    fill: Colors.info,
    stroke: Colors.info,
    strokeWeight: 2,
    cornerRadius: 8,
    textColor: Colors.textLight,
    fontSize: 14,
    fontWeight: 500,
  },
  process: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.info,
    strokeWeight: 2,
    textColor: Colors.textPrimary,
    fontSize: 13,
  },
  decision: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.info,
    strokeWeight: 2,
    textColor: Colors.textPrimary,
    fontSize: 13,
  },
  phase: {
    fill: Colors.blue[100],
    stroke: Colors.info,
    strokeWeight: 2,
    cornerRadius: 4,
    textColor: Colors.textPrimary,
    fontSize: 16,
    fontWeight: 600,
  },
  action: {
    fill: Colors.info,
    stroke: Colors.info,
    strokeWeight: 2,
    cornerRadius: 3,
    textColor: Colors.textLight,
    fontSize: 16,
  },
  touchpoint: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.warning,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.warning,
    fontSize: 12,
  },
  emotion: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.momentOfTruth,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.momentOfTruth,
    fontSize: 12,
  },
  emotionPositive: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.success,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.success,
    fontSize: 12,
  },
  emotionNeutral: {
    fill: Colors.gray[200],
    stroke: Colors.gray[600],
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.textPrimary,
    fontSize: 12,
  },
  emotionNegative: {
    fill: { r: 1, g: 0.854, b: 0.854 },
    stroke: Colors.error,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.error,
    fontSize: 12,
  },
  customerAction: {
    fill: Colors.info,
    stroke: Colors.info,
    strokeWeight: 2,
    cornerRadius: 3,
    textColor: Colors.textLight,
    fontSize: 16,
  },
  frontstage: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.success,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.success,
    fontSize: 12,
  },
  backstage: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.warning,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.warning,
    fontSize: 12,
  },
  support: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.momentOfTruth,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.momentOfTruth,
    fontSize: 12,
  },
  connector: {
    stroke: { r: 0.686, g: 0.686, b: 0.706 },
    strokeWeight: 1,
    opacity: 1,
  },
  connectorLabel: {
    stroke: { r: 0.686, g: 0.686, b: 0.706 },
    strokeWeight: 1,
    opacity: 1,
  },
  sectionBackground: Colors.blue[50],
  alternateBackground: { r: 1, g: 1, b: 1 },
};

/**
 * Experience Map Styles
 * Green/orange palette - human experience, emotions
 */
export const experienceMapStyles: DiagramTypeStyles = {
  start: {
    fill: Colors.blue[100],
    stroke: Colors.info,
    strokeWeight: 2,
    cornerRadius: 8,
    textColor: Colors.textPrimary,
    fontSize: 14,
    fontWeight: 500,
  },
  end: {
    fill: Colors.info,
    stroke: Colors.info,
    strokeWeight: 2,
    cornerRadius: 8,
    textColor: Colors.textLight,
    fontSize: 14,
    fontWeight: 500,
  },
  process: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.info,
    strokeWeight: 2,
    textColor: Colors.textPrimary,
    fontSize: 13,
  },
  decision: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.info,
    strokeWeight: 2,
    textColor: Colors.textPrimary,
    fontSize: 13,
  },
  phase: {
    fill: Colors.blue[100],
    stroke: Colors.info,
    strokeWeight: 2,
    cornerRadius: 4,
    textColor: Colors.textPrimary,
    fontSize: 16,
    fontWeight: 600,
  },
  action: {
    fill: Colors.info,
    stroke: Colors.info,
    strokeWeight: 2,
    cornerRadius: 3,
    textColor: Colors.textLight,
    fontSize: 16,
  },
  touchpoint: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.warning,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.warning,
    fontSize: 12,
  },
  emotion: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.momentOfTruth,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.momentOfTruth,
    fontSize: 12,
  },
  emotionPositive: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.success,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.success,
    fontSize: 12,
  },
  emotionNeutral: {
    fill: Colors.gray[200],
    stroke: Colors.gray[600],
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.textPrimary,
    fontSize: 12,
  },
  emotionNegative: {
    fill: { r: 1, g: 0.854, b: 0.854 },
    stroke: Colors.error,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.error,
    fontSize: 12,
  },
  customerAction: {
    fill: Colors.info,
    stroke: Colors.info,
    strokeWeight: 2,
    cornerRadius: 3,
    textColor: Colors.textLight,
    fontSize: 16,
  },
  frontstage: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.success,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.success,
    fontSize: 12,
  },
  backstage: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.warning,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.warning,
    fontSize: 12,
  },
  support: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.momentOfTruth,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.momentOfTruth,
    fontSize: 12,
  },
  connector: {
    stroke: { r: 0.686, g: 0.686, b: 0.706 },
    strokeWeight: 1,
    opacity: 1,
  },
  connectorLabel: {
    stroke: { r: 0.686, g: 0.686, b: 0.706 },
    strokeWeight: 1,
    opacity: 1,
  },
  sectionBackground: Colors.blue[50],
  alternateBackground: { r: 1, g: 1, b: 1 },
};

/**
 * User Flow Styles
 * Indigo palette - logical, clear flow
 */
export const userFlowStyles: DiagramTypeStyles = {
  start: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.success,
    strokeWeight: 2,
    cornerRadius: 3,
    textColor: Colors.success,
    fontSize: 16,
    fontWeight: 500,
  },
  end: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.error,
    strokeWeight: 2,
    cornerRadius: 3,
    textColor: Colors.error,
    fontSize: 16,
    fontWeight: 500,
  },
  process: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.info,
    strokeWeight: 2,
    cornerRadius: 3,
    textColor: Colors.info,
    fontSize: 16,
  },
  decision: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.warning,
    strokeWeight: 2,
    cornerRadius: 3,
    textColor: Colors.warning,
    fontSize: 16,
  },
  phase: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.info,
    strokeWeight: 2,
    cornerRadius: 3,
    textColor: Colors.info,
    fontSize: 16,
    fontWeight: 600,
  },
  action: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.info,
    strokeWeight: 2,
    cornerRadius: 3,
    textColor: Colors.info,
    fontSize: 16,
  },
  touchpoint: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: { r: 0.863, g: 0.867, b: 0.871 },
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: { r: 0.549, g: 0.561, b: 0.580 },
    fontSize: 12,
  },
  emotion: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: { r: 0.863, g: 0.867, b: 0.871 },
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: { r: 0.549, g: 0.561, b: 0.580 },
    fontSize: 12,
  },
  emotionPositive: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.success,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.success,
    fontSize: 12,
  },
  emotionNeutral: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: { r: 0.863, g: 0.867, b: 0.871 },
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: { r: 0.549, g: 0.561, b: 0.580 },
    fontSize: 12,
  },
  emotionNegative: {
    fill: { r: 1, g: 0.854, b: 0.854 },
    stroke: Colors.error,
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: Colors.error,
    fontSize: 12,
  },
  customerAction: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: Colors.info,
    strokeWeight: 2,
    cornerRadius: 3,
    textColor: Colors.info,
    fontSize: 16,
  },
  frontstage: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: { r: 0.863, g: 0.867, b: 0.871 },
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: { r: 0.549, g: 0.561, b: 0.580 },
    fontSize: 12,
  },
  backstage: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: { r: 0.863, g: 0.867, b: 0.871 },
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: { r: 0.549, g: 0.561, b: 0.580 },
    fontSize: 12,
  },
  support: {
    fill: { r: 1, g: 1, b: 1 },
    stroke: { r: 0.863, g: 0.867, b: 0.871 },
    strokeWeight: 1,
    cornerRadius: 3,
    textColor: { r: 0.549, g: 0.561, b: 0.580 },
    fontSize: 12,
  },
  connector: {
    stroke: { r: 0.686, g: 0.686, b: 0.706 },
    strokeWeight: 1,
    opacity: 1,
  },
  connectorLabel: {
    stroke: { r: 0.686, g: 0.686, b: 0.706 },
    strokeWeight: 1,
    opacity: 1,
  },
  sectionBackground: { r: 1, g: 1, b: 1 },
  alternateBackground: { r: 1, g: 1, b: 1 },
};

/**
 * Get styles for a specific diagram type
 */
export function getStylesForDiagramType(type: string): DiagramTypeStyles {
  switch (type) {
    case 'customer-journey':
      return customerJourneyStyles;
    case 'service-blueprint':
      return serviceBlueprintStyles;
    case 'experience-map':
      return experienceMapStyles;
    case 'user-flow':
    case 'task-flow':
      return userFlowStyles;
    default:
      return userFlowStyles; // Default to user flow styles
  }
}

/**
 * Helper function to apply node style to a shape
 */
export function applyNodeStyle(shape: ShapeWithTextNode, style: NodeStyle): void {
  shape.fills = [{ type: 'SOLID', color: style.fill }];
  shape.strokes = [{ type: 'SOLID', color: style.stroke }];
  shape.strokeWeight = style.strokeWeight;
  
  if (style.cornerRadius !== undefined && 'cornerRadius' in shape) {
    (shape as any).cornerRadius = style.cornerRadius;
  }
  
  // Apply text styling
  if (shape.text) {
    shape.text.fontSize = style.fontSize;
    shape.text.fills = [{ type: 'SOLID', color: style.textColor }];
    
    // Note: fontWeight is not directly settable in FigJam, would need fontName changes
  }
}

/**
 * Helper function to apply connector style
 */
export function applyConnectorStyle(connector: ConnectorNode, style: ConnectorStyle): void {
  connector.strokes = [{ type: 'SOLID', color: style.stroke }];
  connector.strokeWeight = style.strokeWeight;
  
  if (style.opacity !== undefined) {
    connector.opacity = style.opacity;
  }
}
