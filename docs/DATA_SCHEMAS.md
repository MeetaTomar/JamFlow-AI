# Data Schemas & Validation
## FigJam JSON Diagram Builder Plugin

**Version:** 1.0  
**Date:** November 3, 2025

---

## Table of Contents
1. [Template JSON Schema](#1-template-json-schema)
2. [Example Templates](#2-example-templates)
3. [Validation Rules](#3-validation-rules)
4. [Storage Schema](#4-storage-schema)

---

## 1. Template JSON Schema

### 1.1 Complete Template Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "DiagramTemplate",
  "type": "object",
  "required": [
    "id",
    "name",
    "description",
    "category",
    "layout",
    "fieldMappings",
    "styling",
    "compatibility",
    "version"
  ],
  "properties": {
    "id": {
      "type": "string",
      "pattern": "^[a-z0-9-]+$",
      "description": "Unique template identifier"
    },
    "name": {
      "type": "string",
      "minLength": 1,
      "maxLength": 100,
      "description": "Human-readable template name"
    },
    "description": {
      "type": "string",
      "minLength": 1,
      "maxLength": 500,
      "description": "Template purpose and usage"
    },
    "category": {
      "type": "string",
      "enum": [
        "user-flow",
        "task-flow",
        "information-architecture",
        "service-blueprint",
        "experience-map",
        "wireflow",
        "ecosystem-map",
        "mental-model",
        "custom"
      ]
    },
    "thumbnail": {
      "type": "string",
      "format": "uri",
      "description": "Preview image URL or data URI"
    },
    "layout": {
      "$ref": "#/definitions/TemplateLayout"
    },
    "fieldMappings": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/TemplateFieldMapping"
      },
      "minItems": 1
    },
    "styling": {
      "$ref": "#/definitions/TemplateStyle"
    },
    "compatibility": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/JSONStructurePattern"
      },
      "minItems": 1
    },
    "version": {
      "type": "string",
      "pattern": "^\\d+\\.\\d+\\.\\d+$",
      "description": "Semantic version"
    },
    "author": {
      "type": "string",
      "description": "Template author"
    },
    "created": {
      "type": "string",
      "format": "date-time"
    },
    "lastModified": {
      "type": "string",
      "format": "date-time"
    },
    "metadata": {
      "type": "object",
      "description": "Optional custom metadata"
    }
  },
  "definitions": {
    "TemplateLayout": {
      "type": "object",
      "required": ["algorithm", "parameters", "spacing", "alignment"],
      "properties": {
        "algorithm": {
          "type": "string",
          "enum": ["hierarchical", "force-directed", "grid", "circular", "manual"]
        },
        "parameters": {
          "type": "object",
          "properties": {
            "maxNodesPerRow": { "type": "integer", "minimum": 1 },
            "maxDepth": { "type": "integer", "minimum": 1 },
            "springTension": { "type": "number", "minimum": 0 },
            "repulsionForce": { "type": "number", "minimum": 0 },
            "iterations": { "type": "integer", "minimum": 1, "maximum": 1000 }
          }
        },
        "spacing": {
          "type": "object",
          "required": ["horizontal", "vertical", "padding"],
          "properties": {
            "horizontal": { "type": "number", "minimum": 0 },
            "vertical": { "type": "number", "minimum": 0 },
            "padding": { "type": "number", "minimum": 0 }
          }
        },
        "alignment": {
          "type": "object",
          "required": ["horizontal", "vertical"],
          "properties": {
            "horizontal": { "enum": ["left", "center", "right"] },
            "vertical": { "enum": ["top", "middle", "bottom"] }
          }
        }
      }
    },
    "TemplateFieldMapping": {
      "type": "object",
      "required": ["templateField", "jsonPath", "dataType", "required"],
      "properties": {
        "templateField": {
          "type": "string",
          "minLength": 1
        },
        "jsonPath": {
          "type": "string",
          "pattern": "^\\$",
          "description": "JSONPath expression starting with $"
        },
        "dataType": {
          "enum": ["string", "number", "boolean", "object", "array", "date", "null"]
        },
        "required": {
          "type": "boolean"
        },
        "defaultValue": {
          "description": "Default value if field not found"
        },
        "transform": {
          "type": "string",
          "description": "Transformation function name"
        },
        "validation": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/ValidationRule"
          }
        }
      }
    },
    "ValidationRule": {
      "type": "object",
      "required": ["type", "value", "message"],
      "properties": {
        "type": {
          "enum": ["required", "minLength", "maxLength", "pattern", "range", "enum"]
        },
        "value": {
          "description": "Rule-specific value"
        },
        "message": {
          "type": "string",
          "description": "Error message to display"
        }
      }
    },
    "TemplateStyle": {
      "type": "object",
      "required": ["nodes", "connections", "colors", "typography"],
      "properties": {
        "nodes": {
          "type": "object",
          "required": ["default"],
          "properties": {
            "default": { "$ref": "#/definitions/NodeStyle" },
            "byType": {
              "type": "object",
              "additionalProperties": { "$ref": "#/definitions/NodeStyle" }
            },
            "byField": {
              "type": "object",
              "additionalProperties": { "$ref": "#/definitions/NodeStyle" }
            }
          }
        },
        "connections": {
          "type": "object",
          "required": ["default"],
          "properties": {
            "default": { "$ref": "#/definitions/ConnectionStyle" },
            "byType": {
              "type": "object",
              "additionalProperties": { "$ref": "#/definitions/ConnectionStyle" }
            }
          }
        },
        "colors": { "$ref": "#/definitions/ColorScheme" },
        "typography": { "$ref": "#/definitions/TypographySettings" }
      }
    },
    "NodeStyle": {
      "type": "object",
      "required": ["shape", "fill", "stroke", "strokeWidth", "padding", "textColor", "fontSize", "fontWeight"],
      "properties": {
        "shape": {
          "enum": ["sticky", "rectangle", "circle", "diamond", "text"]
        },
        "fill": {
          "type": "string",
          "pattern": "^#[0-9A-Fa-f]{6}$"
        },
        "stroke": {
          "type": "string",
          "pattern": "^#[0-9A-Fa-f]{6}$"
        },
        "strokeWidth": {
          "type": "number",
          "minimum": 0
        },
        "cornerRadius": {
          "type": "number",
          "minimum": 0
        },
        "width": {
          "type": "number",
          "minimum": 1
        },
        "height": {
          "type": "number",
          "minimum": 1
        },
        "padding": {
          "type": "number",
          "minimum": 0
        },
        "textColor": {
          "type": "string",
          "pattern": "^#[0-9A-Fa-f]{6}$"
        },
        "fontSize": {
          "type": "number",
          "minimum": 8,
          "maximum": 72
        },
        "fontWeight": {
          "enum": ["normal", "medium", "bold"]
        }
      }
    },
    "ConnectionStyle": {
      "type": "object",
      "required": ["stroke", "strokeWidth", "arrow", "routing"],
      "properties": {
        "stroke": {
          "type": "string",
          "pattern": "^#[0-9A-Fa-f]{6}$"
        },
        "strokeWidth": {
          "type": "number",
          "minimum": 1
        },
        "strokeDashArray": {
          "type": "array",
          "items": { "type": "number" }
        },
        "arrow": {
          "enum": ["none", "start", "end", "both"]
        },
        "routing": {
          "enum": ["direct", "orthogonal", "curved"]
        }
      }
    },
    "ColorScheme": {
      "type": "object",
      "required": ["primary", "secondary", "accent", "background", "text", "border"],
      "properties": {
        "primary": { "type": "string", "pattern": "^#[0-9A-Fa-f]{6}$" },
        "secondary": { "type": "string", "pattern": "^#[0-9A-Fa-f]{6}$" },
        "accent": { "type": "string", "pattern": "^#[0-9A-Fa-f]{6}$" },
        "background": { "type": "string", "pattern": "^#[0-9A-Fa-f]{6}$" },
        "text": { "type": "string", "pattern": "^#[0-9A-Fa-f]{6}$" },
        "border": { "type": "string", "pattern": "^#[0-9A-Fa-f]{6}$" }
      }
    },
    "TypographySettings": {
      "type": "object",
      "required": ["fontFamily", "baseFontSize", "headingScale", "lineHeight"],
      "properties": {
        "fontFamily": { "type": "string" },
        "baseFontSize": { "type": "number", "minimum": 8 },
        "headingScale": { "type": "number", "minimum": 1 },
        "lineHeight": { "type": "number", "minimum": 1 }
      }
    },
    "JSONStructurePattern": {
      "type": "object",
      "required": ["description", "requiredKeys", "patterns"],
      "properties": {
        "description": { "type": "string" },
        "requiredKeys": {
          "type": "array",
          "items": { "type": "string" }
        },
        "optionalKeys": {
          "type": "array",
          "items": { "type": "string" }
        },
        "patterns": {
          "type": "array",
          "items": {
            "type": "object",
            "required": ["key", "pattern"],
            "properties": {
              "key": { "type": "string" },
              "pattern": { "$ref": "#/definitions/StructurePattern" }
            }
          }
        }
      }
    },
    "StructurePattern": {
      "oneOf": [
        {
          "type": "object",
          "required": ["type"],
          "properties": {
            "type": { "const": "object" },
            "properties": {
              "type": "object",
              "additionalProperties": { "$ref": "#/definitions/StructurePattern" }
            }
          }
        },
        {
          "type": "object",
          "required": ["type"],
          "properties": {
            "type": { "const": "array" },
            "items": { "$ref": "#/definitions/StructurePattern" }
          }
        },
        {
          "type": "object",
          "required": ["type", "dataType"],
          "properties": {
            "type": { "const": "primitive" },
            "dataType": { "enum": ["string", "number", "boolean", "date", "null"] }
          }
        }
      ]
    }
  }
}
```

---

## 2. Example Templates

### 2.1 User Flow Diagram Template

```json
{
  "id": "user-flow-basic",
  "name": "User Flow Diagram",
  "description": "Visualize user navigation paths with decision points and outcomes",
  "category": "user-flow",
  "thumbnail": "data:image/svg+xml;base64,...",
  "layout": {
    "algorithm": "hierarchical",
    "parameters": {
      "maxDepth": 8,
      "iterations": 100
    },
    "spacing": {
      "horizontal": 200,
      "vertical": 120,
      "padding": 20
    },
    "alignment": {
      "horizontal": "center",
      "vertical": "top"
    }
  },
  "fieldMappings": [
    {
      "templateField": "screen_name",
      "jsonPath": "$.screens[*].name",
      "dataType": "string",
      "required": true,
      "validation": [
        {
          "type": "required",
          "value": true,
          "message": "Screen name is required"
        }
      ]
    },
    {
      "templateField": "screen_type",
      "jsonPath": "$.screens[*].type",
      "dataType": "string",
      "required": false,
      "defaultValue": "screen",
      "validation": [
        {
          "type": "enum",
          "value": ["screen", "decision", "action", "outcome"],
          "message": "Screen type must be: screen, decision, action, or outcome"
        }
      ]
    },
    {
      "templateField": "user_action",
      "jsonPath": "$.screens[*].action",
      "dataType": "string",
      "required": false,
      "defaultValue": ""
    },
    {
      "templateField": "next_screens",
      "jsonPath": "$.screens[*].next",
      "dataType": "array",
      "required": false,
      "defaultValue": []
    },
    {
      "templateField": "condition",
      "jsonPath": "$.screens[*].condition",
      "dataType": "string",
      "required": false
    }
  ],
  "styling": {
    "nodes": {
      "default": {
        "shape": "rectangle",
        "fill": "#FFFFFF",
        "stroke": "#1A237E",
        "strokeWidth": 2,
        "cornerRadius": 8,
        "padding": 16,
        "textColor": "#1A237E",
        "fontSize": 14,
        "fontWeight": "normal"
      },
      "byType": {
        "screen": {
          "shape": "rectangle",
          "fill": "#E3F2FD",
          "stroke": "#1A237E",
          "strokeWidth": 2,
          "cornerRadius": 8,
          "padding": 16,
          "textColor": "#1A237E",
          "fontSize": 14,
          "fontWeight": "medium"
        },
        "decision": {
          "shape": "diamond",
          "fill": "#FFF9C4",
          "stroke": "#F57F17",
          "strokeWidth": 2,
          "padding": 16,
          "textColor": "#F57F17",
          "fontSize": 13,
          "fontWeight": "medium"
        },
        "action": {
          "shape": "rectangle",
          "fill": "#E8F5E9",
          "stroke": "#2E7D32",
          "strokeWidth": 2,
          "cornerRadius": 4,
          "padding": 12,
          "textColor": "#1B5E20",
          "fontSize": 13,
          "fontWeight": "normal"
        },
        "outcome": {
          "shape": "rectangle",
          "fill": "#F3E5F5",
          "stroke": "#7B1FA2",
          "strokeWidth": 2,
          "cornerRadius": 16,
          "padding": 16,
          "textColor": "#4A148C",
          "fontSize": 14,
          "fontWeight": "medium"
        }
      }
    },
    "connections": {
      "default": {
        "stroke": "#1A237E",
        "strokeWidth": 2,
        "arrow": "end",
        "routing": "orthogonal"
      },
      "byType": {
        "primary": {
          "stroke": "#1A237E",
          "strokeWidth": 3,
          "arrow": "end",
          "routing": "orthogonal"
        },
        "alternative": {
          "stroke": "#757575",
          "strokeWidth": 2,
          "strokeDashArray": [5, 5],
          "arrow": "end",
          "routing": "orthogonal"
        },
        "error": {
          "stroke": "#D32F2F",
          "strokeWidth": 2,
          "arrow": "end",
          "routing": "curved"
        }
      }
    },
    "colors": {
      "primary": "#1A237E",
      "secondary": "#03A9F4",
      "accent": "#D32F2F",
      "background": "#FFFFFF",
      "text": "#212121",
      "border": "#BDBDBD"
    },
    "typography": {
      "fontFamily": "Roboto",
      "baseFontSize": 14,
      "headingScale": 1.25,
      "lineHeight": 1.5
    }
  },
  "compatibility": [
    {
      "description": "User flow JSON structure",
      "requiredKeys": ["screens"],
      "optionalKeys": ["title", "description", "metadata"],
      "patterns": [
        {
          "key": "screens",
          "pattern": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "name": { "type": "primitive", "dataType": "string" },
                "type": { "type": "primitive", "dataType": "string" },
                "action": { "type": "primitive", "dataType": "string" },
                "next": { "type": "array" }
              }
            }
          }
        }
      ]
    }
  ],
  "version": "1.0.0",
  "author": "System",
  "created": "2025-11-03T00:00:00Z",
  "lastModified": "2025-11-03T00:00:00Z"
}
```

### 2.2 Service Blueprint Template

```json
{
  "id": "service-blueprint",
  "name": "Service Blueprint",
  "description": "Visualize service interactions across front-stage, back-stage, and support processes",
  "category": "service-blueprint",
  "thumbnail": "data:image/svg+xml;base64,...",
  "layout": {
    "algorithm": "grid",
    "parameters": {
      "maxNodesPerRow": 6
    },
    "spacing": {
      "horizontal": 180,
      "vertical": 140,
      "padding": 20
    },
    "alignment": {
      "horizontal": "left",
      "vertical": "top"
    }
  },
  "fieldMappings": [
    {
      "templateField": "step_name",
      "jsonPath": "$.touchpoints[*].name",
      "dataType": "string",
      "required": true
    },
    {
      "templateField": "stage",
      "jsonPath": "$.touchpoints[*].stage",
      "dataType": "string",
      "required": true,
      "validation": [
        {
          "type": "enum",
          "value": ["physical_evidence", "customer_action", "frontstage", "backstage", "support"],
          "message": "Stage must be one of: physical_evidence, customer_action, frontstage, backstage, support"
        }
      ]
    },
    {
      "templateField": "description",
      "jsonPath": "$.touchpoints[*].description",
      "dataType": "string",
      "required": false,
      "defaultValue": ""
    },
    {
      "templateField": "actors",
      "jsonPath": "$.touchpoints[*].actors[*]",
      "dataType": "array",
      "required": false
    },
    {
      "templateField": "pain_points",
      "jsonPath": "$.touchpoints[*].painPoints[*]",
      "dataType": "array",
      "required": false
    },
    {
      "templateField": "sequence",
      "jsonPath": "$.touchpoints[*].sequence",
      "dataType": "number",
      "required": false,
      "defaultValue": 0
    }
  ],
  "styling": {
    "nodes": {
      "default": {
        "shape": "rectangle",
        "fill": "#FFFFFF",
        "stroke": "#1A237E",
        "strokeWidth": 2,
        "cornerRadius": 4,
        "width": 160,
        "height": 100,
        "padding": 12,
        "textColor": "#1A237E",
        "fontSize": 12,
        "fontWeight": "normal"
      },
      "byField": {
        "physical_evidence": {
          "shape": "rectangle",
          "fill": "#E1F5FE",
          "stroke": "#0277BD",
          "strokeWidth": 2,
          "cornerRadius": 4,
          "padding": 12,
          "textColor": "#01579B",
          "fontSize": 12,
          "fontWeight": "normal"
        },
        "customer_action": {
          "shape": "rectangle",
          "fill": "#FFF3E0",
          "stroke": "#E65100",
          "strokeWidth": 3,
          "cornerRadius": 4,
          "padding": 12,
          "textColor": "#E65100",
          "fontSize": 12,
          "fontWeight": "bold"
        },
        "frontstage": {
          "shape": "rectangle",
          "fill": "#F1F8E9",
          "stroke": "#558B2F",
          "strokeWidth": 2,
          "cornerRadius": 4,
          "padding": 12,
          "textColor": "#33691E",
          "fontSize": 12,
          "fontWeight": "medium"
        },
        "backstage": {
          "shape": "rectangle",
          "fill": "#FFF9C4",
          "stroke": "#F57F17",
          "strokeWidth": 2,
          "cornerRadius": 4,
          "padding": 12,
          "textColor": "#F57F17",
          "fontSize": 12,
          "fontWeight": "normal"
        },
        "support": {
          "shape": "rectangle",
          "fill": "#F3E5F5",
          "stroke": "#6A1B9A",
          "strokeWidth": 2,
          "cornerRadius": 4,
          "padding": 12,
          "textColor": "#4A148C",
          "fontSize": 12,
          "fontWeight": "normal"
        }
      }
    },
    "connections": {
      "default": {
        "stroke": "#1A237E",
        "strokeWidth": 2,
        "arrow": "end",
        "routing": "direct"
      },
      "byType": {
        "sequence": {
          "stroke": "#1A237E",
          "strokeWidth": 2,
          "arrow": "end",
          "routing": "orthogonal"
        },
        "support_link": {
          "stroke": "#6A1B9A",
          "strokeWidth": 1,
          "strokeDashArray": [3, 3],
          "arrow": "none",
          "routing": "direct"
        }
      }
    },
    "colors": {
      "primary": "#1A237E",
      "secondary": "#03A9F4",
      "accent": "#D32F2F",
      "background": "#FFFFFF",
      "text": "#212121",
      "border": "#BDBDBD"
    },
    "typography": {
      "fontFamily": "Roboto",
      "baseFontSize": 12,
      "headingScale": 1.2,
      "lineHeight": 1.4
    }
  },
  "compatibility": [
    {
      "description": "Service blueprint format",
      "requiredKeys": ["touchpoints"],
      "optionalKeys": ["service_name", "journey_name", "metadata"],
      "patterns": [
        {
          "key": "touchpoints",
          "pattern": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "name": { "type": "primitive", "dataType": "string" },
                "stage": { "type": "primitive", "dataType": "string" },
                "description": { "type": "primitive", "dataType": "string" },
                "sequence": { "type": "primitive", "dataType": "number" }
              }
            }
          }
        }
      ]
    }
  ],
  "version": "1.0.0",
  "author": "System",
  "created": "2025-11-03T00:00:00Z",
  "lastModified": "2025-11-03T00:00:00Z"
}
```

### 2.3 Experience Map Template

```json
{
  "id": "experience-map",
  "name": "User Experience Map",
  "description": "Visualize user journey with emotions, touchpoints, and pain points across time",
  "category": "experience-map",
  "thumbnail": "data:image/svg+xml;base64,...",
  "layout": {
    "algorithm": "grid",
    "parameters": {
      "maxNodesPerRow": 5
    },
    "spacing": {
      "horizontal": 200,
      "vertical": 160,
      "padding": 24
    },
    "alignment": {
      "horizontal": "center",
      "vertical": "top"
    }
  },
  "fieldMappings": [
    {
      "templateField": "phase_name",
      "jsonPath": "$.phases[*].name",
      "dataType": "string",
      "required": true
    },
    {
      "templateField": "user_goal",
      "jsonPath": "$.phases[*].goal",
      "dataType": "string",
      "required": false
    },
    {
      "templateField": "touchpoints",
      "jsonPath": "$.phases[*].touchpoints[*]",
      "dataType": "array",
      "required": true
    },
    {
      "templateField": "emotions",
      "jsonPath": "$.phases[*].emotions[*]",
      "dataType": "array",
      "required": false
    },
    {
      "templateField": "pain_points",
      "jsonPath": "$.phases[*].painPoints[*]",
      "dataType": "array",
      "required": false
    },
    {
      "templateField": "opportunities",
      "jsonPath": "$.phases[*].opportunities[*]",
      "dataType": "array",
      "required": false
    },
    {
      "templateField": "sentiment_score",
      "jsonPath": "$.phases[*].sentiment",
      "dataType": "number",
      "required": false,
      "defaultValue": 0,
      "validation": [
        {
          "type": "range",
          "value": [-5, 5],
          "message": "Sentiment score must be between -5 and 5"
        }
      ]
    }
  ],
  "styling": {
    "nodes": {
      "default": {
        "shape": "sticky",
        "fill": "#03A9F4",
        "stroke": "#01579B",
        "strokeWidth": 0,
        "padding": 20,
        "textColor": "#FFFFFF",
        "fontSize": 14,
        "fontWeight": "medium"
      },
      "byField": {
        "positive_sentiment": {
          "shape": "sticky",
          "fill": "#66BB6A",
          "stroke": "#2E7D32",
          "strokeWidth": 0,
          "padding": 20,
          "textColor": "#FFFFFF",
          "fontSize": 14,
          "fontWeight": "medium"
        },
        "neutral_sentiment": {
          "shape": "sticky",
          "fill": "#9E9E9E",
          "stroke": "#616161",
          "strokeWidth": 0,
          "padding": 20,
          "textColor": "#FFFFFF",
          "fontSize": 14,
          "fontWeight": "medium"
        },
        "negative_sentiment": {
          "shape": "sticky",
          "fill": "#EF5350",
          "stroke": "#C62828",
          "strokeWidth": 0,
          "padding": 20,
          "textColor": "#FFFFFF",
          "fontSize": 14,
          "fontWeight": "medium"
        }
      },
      "byType": {
        "touchpoint": {
          "shape": "circle",
          "fill": "#FFFFFF",
          "stroke": "#1A237E",
          "strokeWidth": 3,
          "padding": 16,
          "textColor": "#1A237E",
          "fontSize": 12,
          "fontWeight": "normal"
        },
        "pain_point": {
          "shape": "rectangle",
          "fill": "#FFEBEE",
          "stroke": "#D32F2F",
          "strokeWidth": 2,
          "cornerRadius": 4,
          "padding": 12,
          "textColor": "#B71C1C",
          "fontSize": 12,
          "fontWeight": "normal"
        },
        "opportunity": {
          "shape": "rectangle",
          "fill": "#E8F5E9",
          "stroke": "#388E3C",
          "strokeWidth": 2,
          "cornerRadius": 4,
          "padding": 12,
          "textColor": "#1B5E20",
          "fontSize": 12,
          "fontWeight": "normal"
        }
      }
    },
    "connections": {
      "default": {
        "stroke": "#1A237E",
        "strokeWidth": 3,
        "arrow": "end",
        "routing": "curved"
      },
      "byType": {
        "journey_path": {
          "stroke": "#1A237E",
          "strokeWidth": 4,
          "arrow": "end",
          "routing": "curved"
        },
        "touchpoint_link": {
          "stroke": "#03A9F4",
          "strokeWidth": 2,
          "strokeDashArray": [4, 4],
          "arrow": "none",
          "routing": "direct"
        }
      }
    },
    "colors": {
      "primary": "#1A237E",
      "secondary": "#03A9F4",
      "accent": "#D32F2F",
      "background": "#FFFFFF",
      "text": "#212121",
      "border": "#BDBDBD"
    },
    "typography": {
      "fontFamily": "Roboto",
      "baseFontSize": 14,
      "headingScale": 1.3,
      "lineHeight": 1.5
    }
  },
  "compatibility": [
    {
      "description": "Experience map JSON format",
      "requiredKeys": ["phases"],
      "optionalKeys": ["persona", "scenario", "timeframe", "metadata"],
      "patterns": [
        {
          "key": "phases",
          "pattern": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "name": { "type": "primitive", "dataType": "string" },
                "goal": { "type": "primitive", "dataType": "string" },
                "touchpoints": { "type": "array" },
                "emotions": { "type": "array" },
                "sentiment": { "type": "primitive", "dataType": "number" }
              }
            }
          }
        }
      ]
    }
  ],
  "version": "1.0.0",
  "author": "System",
  "created": "2025-11-03T00:00:00Z",
  "lastModified": "2025-11-03T00:00:00Z"
}
```

---

## 3. Validation Rules

### 3.1 Template Validation

```typescript
/**
 * Validates a template against schema
 */
function validateTemplate(template: any): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];
  
  // Required fields
  if (!template.id) {
    errors.push({
      field: 'id',
      message: 'Template ID is required',
      severity: 'error'
    });
  }
  
  // ID format
  if (template.id && !/^[a-z0-9-]+$/.test(template.id)) {
    errors.push({
      field: 'id',
      message: 'Template ID must contain only lowercase letters, numbers, and hyphens',
      severity: 'error'
    });
  }
  
  // Name length
  if (template.name && template.name.length > 100) {
    errors.push({
      field: 'name',
      message: 'Template name must be 100 characters or less',
      severity: 'error'
    });
  }
  
  // Version format
  if (template.version && !/^\d+\.\d+\.\d+$/.test(template.version)) {
    errors.push({
      field: 'version',
      message: 'Version must follow semantic versioning (e.g., 1.0.0)',
      severity: 'error'
    });
  }
  
  // Field mappings
  if (!template.fieldMappings || template.fieldMappings.length === 0) {
    errors.push({
      field: 'fieldMappings',
      message: 'At least one field mapping is required',
      severity: 'error'
    });
  }
  
  // Validate each field mapping
  template.fieldMappings?.forEach((mapping: any, index: number) => {
    if (!mapping.jsonPath || !mapping.jsonPath.startsWith('$')) {
      errors.push({
        field: `fieldMappings[${index}].jsonPath`,
        message: 'JSONPath expression must start with $',
        severity: 'error'
      });
    }
  });
  
  // Color format validation
  const validateColor = (color: string, field: string) => {
    if (!/^#[0-9A-Fa-f]{6}$/.test(color)) {
      errors.push({
        field,
        message: 'Color must be in hex format (#RRGGBB)',
        severity: 'error'
      });
    }
  };
  
  if (template.styling?.colors) {
    Object.entries(template.styling.colors).forEach(([key, value]) => {
      validateColor(value as string, `styling.colors.${key}`);
    });
  }
  
  // Warnings
  if (!template.thumbnail) {
    warnings.push({
      field: 'thumbnail',
      message: 'Template should include a thumbnail for better UX',
      severity: 'warning'
    });
  }
  
  if (!template.author) {
    warnings.push({
      field: 'author',
      message: 'Template should include author information',
      severity: 'warning'
    });
  }
  
  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}
```

### 3.2 JSON Input Validation

```typescript
/**
 * Validates uploaded JSON file
 */
function validateJSONInput(content: string): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];
  
  // Size check
  const sizeInMB = new Blob([content]).size / (1024 * 1024);
  if (sizeInMB > 10) {
    warnings.push({
      field: 'file',
      message: `Large file (${sizeInMB.toFixed(2)}MB). Processing may be slow.`,
      severity: 'warning'
    });
  }
  
  // Depth check (prevent DoS)
  const maxDepth = 50;
  let currentDepth = 0;
  let maxEncountered = 0;
  
  for (const char of content) {
    if (char === '{' || char === '[') {
      currentDepth++;
      maxEncountered = Math.max(maxEncountered, currentDepth);
    } else if (char === '}' || char === ']') {
      currentDepth--;
    }
    
    if (maxEncountered > maxDepth) {
      errors.push({
        field: 'structure',
        message: `JSON depth exceeds maximum of ${maxDepth} levels`,
        severity: 'error'
      });
      break;
    }
  }
  
  // Try to parse
  try {
    JSON.parse(content);
  } catch (e: any) {
    errors.push({
      field: 'content',
      message: `Invalid JSON: ${e.message}`,
      severity: 'error'
    });
  }
  
  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}
```

---

## 4. Storage Schema

### 4.1 IndexedDB Schema

```typescript
/**
 * IndexedDB database schema
 */
interface DatabaseSchema {
  name: 'FigJamDiagramBuilder';
  version: 1;
  stores: {
    templates: TemplateStore;
    preferences: PreferenceStore;
    sessions: SessionStore;
    cache: CacheStore;
  };
}

interface TemplateStore {
  keyPath: 'id';
  indexes: {
    byCategory: { keyPath: 'category'; unique: false };
    byAuthor: { keyPath: 'author'; unique: false };
    byCreated: { keyPath: 'created'; unique: false };
  };
  schema: DiagramTemplate;
}

interface PreferenceStore {
  keyPath: 'key';
  schema: {
    key: string;
    value: any;
    updatedAt: Date;
  };
}

interface SessionStore {
  keyPath: 'id';
  autoIncrement: true;
  schema: {
    id?: number;
    templateId: string;
    jsonData: any;
    timestamp: Date;
  };
}

interface CacheStore {
  keyPath: 'key';
  schema: {
    key: string;
    data: any;
    expiresAt: Date;
  };
}
```

### 4.2 Example Storage Operations

```typescript
// Save template
async function saveTemplate(template: DiagramTemplate): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction('templates', 'readwrite');
  const store = tx.objectStore('templates');
  
  await store.put(template);
  await tx.complete;
}

// Query templates by category
async function getTemplatesByCategory(
  category: TemplateCategory
): Promise<DiagramTemplate[]> {
  const db = await openDatabase();
  const tx = db.transaction('templates', 'readonly');
  const index = tx.objectStore('templates').index('byCategory');
  
  return await index.getAll(category);
}
```

### 2.4 Task Flow Template

```json
{
  "id": "task-flow-linear",
  "name": "Task Flow Diagram",
  "description": "Visualize step-by-step task completion with optional branching paths",
  "category": "task-flow",
  "thumbnail": "data:image/svg+xml;base64,...",
  "layout": {
    "algorithm": "hierarchical",
    "parameters": {
      "maxDepth": 10,
      "iterations": 100
    },
    "spacing": {
      "horizontal": 180,
      "vertical": 100,
      "padding": 16
    },
    "alignment": {
      "horizontal": "left",
      "vertical": "middle"
    }
  },
  "fieldMappings": [
    {
      "templateField": "task_name",
      "jsonPath": "$.tasks[*].name",
      "dataType": "string",
      "required": true
    },
    {
      "templateField": "step_number",
      "jsonPath": "$.tasks[*].steps[*].number",
      "dataType": "number",
      "required": true
    },
    {
      "templateField": "step_action",
      "jsonPath": "$.tasks[*].steps[*].action",
      "dataType": "string",
      "required": true
    },
    {
      "templateField": "screen_name",
      "jsonPath": "$.tasks[*].steps[*].screen",
      "dataType": "string",
      "required": false
    },
    {
      "templateField": "is_required",
      "jsonPath": "$.tasks[*].steps[*].required",
      "dataType": "boolean",
      "required": false,
      "defaultValue": true
    },
    {
      "templateField": "is_decision",
      "jsonPath": "$.tasks[*].steps[*].decision",
      "dataType": "boolean",
      "required": false,
      "defaultValue": false
    },
    {
      "templateField": "branches",
      "jsonPath": "$.tasks[*].steps[*].branches[*]",
      "dataType": "array",
      "required": false,
      "defaultValue": []
    },
    {
      "templateField": "next_step",
      "jsonPath": "$.tasks[*].steps[*].next",
      "dataType": "string",
      "required": false
    }
  ],
  "styling": {
    "nodes": {
      "default": {
        "shape": "rectangle",
        "fill": "#E3F2FD",
        "stroke": "#1A237E",
        "strokeWidth": 2,
        "cornerRadius": 8,
        "padding": 16,
        "textColor": "#1A237E",
        "fontSize": 14,
        "fontWeight": "normal"
      },
      "byType": {
        "required_step": {
          "shape": "rectangle",
          "fill": "#1A237E",
          "stroke": "#000051",
          "strokeWidth": 0,
          "cornerRadius": 8,
          "padding": 16,
          "textColor": "#FFFFFF",
          "fontSize": 14,
          "fontWeight": "medium"
        },
        "optional_step": {
          "shape": "rectangle",
          "fill": "#E3F2FD",
          "stroke": "#1A237E",
          "strokeWidth": 2,
          "strokeDashArray": [5, 5],
          "cornerRadius": 8,
          "padding": 16,
          "textColor": "#1A237E",
          "fontSize": 14,
          "fontWeight": "normal"
        },
        "decision_point": {
          "shape": "diamond",
          "fill": "#FFF9C4",
          "stroke": "#F57F17",
          "strokeWidth": 2,
          "padding": 16,
          "textColor": "#F57F17",
          "fontSize": 13,
          "fontWeight": "medium"
        },
        "start": {
          "shape": "circle",
          "fill": "#66BB6A",
          "stroke": "#2E7D32",
          "strokeWidth": 0,
          "padding": 20,
          "textColor": "#FFFFFF",
          "fontSize": 16,
          "fontWeight": "bold"
        },
        "end": {
          "shape": "circle",
          "fill": "#D32F2F",
          "stroke": "#9A0007",
          "strokeWidth": 0,
          "padding": 20,
          "textColor": "#FFFFFF",
          "fontSize": 16,
          "fontWeight": "bold"
        }
      }
    },
    "connections": {
      "default": {
        "stroke": "#1A237E",
        "strokeWidth": 2,
        "arrow": "end",
        "routing": "orthogonal"
      },
      "byType": {
        "primary_path": {
          "stroke": "#1A237E",
          "strokeWidth": 3,
          "arrow": "end",
          "routing": "orthogonal"
        },
        "alternative_path": {
          "stroke": "#757575",
          "strokeWidth": 2,
          "strokeDashArray": [5, 5],
          "arrow": "end",
          "routing": "orthogonal"
        },
        "error_path": {
          "stroke": "#D32F2F",
          "strokeWidth": 2,
          "arrow": "end",
          "routing": "curved"
        }
      }
    },
    "colors": {
      "primary": "#1A237E",
      "secondary": "#03A9F4",
      "accent": "#D32F2F",
      "background": "#FFFFFF",
      "text": "#212121",
      "border": "#BDBDBD"
    },
    "typography": {
      "fontFamily": "Roboto",
      "baseFontSize": 14,
      "headingScale": 1.2,
      "lineHeight": 1.4
    }
  },
  "compatibility": [
    {
      "description": "Task flow JSON structure with linear or branching paths",
      "requiredKeys": ["tasks"],
      "optionalKeys": ["title", "description", "metadata"],
      "patterns": [
        {
          "key": "tasks",
          "pattern": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "name": { "type": "primitive", "dataType": "string" },
                "steps": {
                  "type": "array",
                  "items": {
                    "type": "object",
                    "properties": {
                      "number": { "type": "primitive", "dataType": "number" },
                      "action": { "type": "primitive", "dataType": "string" },
                      "decision": { "type": "primitive", "dataType": "boolean" },
                      "branches": { "type": "array" }
                    }
                  }
                }
              }
            }
          }
        }
      ]
    }
  ],
  "version": "1.0.0",
  "author": "System",
  "created": "2025-11-04T00:00:00Z",
  "lastModified": "2025-11-04T00:00:00Z"
}
```

### 2.5 Information Architecture (Sitemap) Template

```json
{
  "id": "sitemap-hierarchy",
  "name": "Information Architecture / Sitemap",
  "description": "Visualize site structure and navigation hierarchy up to 8 levels deep",
  "category": "information-architecture",
  "thumbnail": "data:image/svg+xml;base64,...",
  "layout": {
    "algorithm": "hierarchical",
    "parameters": {
      "maxDepth": 8,
      "iterations": 150
    },
    "spacing": {
      "horizontal": 160,
      "vertical": 120,
      "padding": 20
    },
    "alignment": {
      "horizontal": "center",
      "vertical": "top"
    }
  },
  "fieldMappings": [
    {
      "templateField": "page_name",
      "jsonPath": "$..name",
      "dataType": "string",
      "required": true
    },
    {
      "templateField": "page_type",
      "jsonPath": "$..type",
      "dataType": "string",
      "required": false,
      "defaultValue": "page",
      "validation": [
        {
          "type": "enum",
          "value": ["homepage", "category", "page", "utility", "external"],
          "message": "Page type must be: homepage, category, page, utility, or external"
        }
      ]
    },
    {
      "templateField": "page_url",
      "jsonPath": "$..url",
      "dataType": "string",
      "required": false
    },
    {
      "templateField": "children",
      "jsonPath": "$..children",
      "dataType": "array",
      "required": false,
      "defaultValue": []
    },
    {
      "templateField": "level",
      "jsonPath": "$..level",
      "dataType": "number",
      "required": false,
      "validation": [
        {
          "type": "range",
          "value": [1, 8],
          "message": "Level must be between 1 and 8"
        }
      ]
    },
    {
      "templateField": "metadata",
      "jsonPath": "$..metadata",
      "dataType": "object",
      "required": false
    }
  ],
  "styling": {
    "nodes": {
      "default": {
        "shape": "rectangle",
        "fill": "#E3F2FD",
        "stroke": "#1A237E",
        "strokeWidth": 2,
        "cornerRadius": 4,
        "width": 140,
        "padding": 12,
        "textColor": "#1A237E",
        "fontSize": 13,
        "fontWeight": "normal"
      },
      "byType": {
        "homepage": {
          "shape": "sticky",
          "fill": "#1A237E",
          "stroke": "#000051",
          "strokeWidth": 0,
          "width": 160,
          "padding": 20,
          "textColor": "#FFFFFF",
          "fontSize": 16,
          "fontWeight": "bold"
        },
        "category": {
          "shape": "rectangle",
          "fill": "#03A9F4",
          "stroke": "#01579B",
          "strokeWidth": 0,
          "cornerRadius": 4,
          "width": 140,
          "padding": 14,
          "textColor": "#FFFFFF",
          "fontSize": 14,
          "fontWeight": "medium"
        },
        "page": {
          "shape": "rectangle",
          "fill": "#E3F2FD",
          "stroke": "#1A237E",
          "strokeWidth": 2,
          "cornerRadius": 4,
          "width": 140,
          "padding": 12,
          "textColor": "#1A237E",
          "fontSize": 13,
          "fontWeight": "normal"
        },
        "utility": {
          "shape": "rectangle",
          "fill": "#F5F5F5",
          "stroke": "#757575",
          "strokeWidth": 1,
          "cornerRadius": 4,
          "width": 120,
          "padding": 10,
          "textColor": "#424242",
          "fontSize": 12,
          "fontWeight": "normal"
        },
        "external": {
          "shape": "rectangle",
          "fill": "#FFFFFF",
          "stroke": "#9E9E9E",
          "strokeWidth": 1,
          "strokeDashArray": [4, 4],
          "cornerRadius": 4,
          "width": 120,
          "padding": 10,
          "textColor": "#616161",
          "fontSize": 12,
          "fontWeight": "normal"
        }
      }
    },
    "connections": {
      "default": {
        "stroke": "#1A237E",
        "strokeWidth": 2,
        "arrow": "end",
        "routing": "orthogonal"
      },
      "byType": {
        "parent_child": {
          "stroke": "#1A237E",
          "strokeWidth": 2,
          "arrow": "end",
          "routing": "orthogonal"
        },
        "external_link": {
          "stroke": "#9E9E9E",
          "strokeWidth": 1,
          "strokeDashArray": [4, 4],
          "arrow": "end",
          "routing": "direct"
        }
      }
    },
    "colors": {
      "primary": "#1A237E",
      "secondary": "#03A9F4",
      "accent": "#D32F2F",
      "background": "#FFFFFF",
      "text": "#212121",
      "border": "#BDBDBD"
    },
    "typography": {
      "fontFamily": "Roboto",
      "baseFontSize": 13,
      "headingScale": 1.3,
      "lineHeight": 1.4
    }
  },
  "compatibility": [
    {
      "description": "Hierarchical sitemap JSON structure",
      "requiredKeys": ["sitemap"],
      "optionalKeys": ["title", "domain", "metadata"],
      "patterns": [
        {
          "key": "sitemap",
          "pattern": {
            "type": "object",
            "properties": {
              "name": { "type": "primitive", "dataType": "string" },
              "type": { "type": "primitive", "dataType": "string" },
              "children": {
                "type": "array",
                "items": { "type": "object" }
              }
            }
          }
        }
      ]
    },
    {
      "description": "Flat navigation array structure",
      "requiredKeys": ["pages"],
      "patterns": [
        {
          "key": "pages",
          "pattern": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "name": { "type": "primitive", "dataType": "string" },
                "parent": { "type": "primitive", "dataType": "string" },
                "level": { "type": "primitive", "dataType": "number" }
              }
            }
          }
        }
      ]
    }
  ],
  "version": "1.0.0",
  "author": "System",
  "created": "2025-11-04T00:00:00Z",
  "lastModified": "2025-11-04T00:00:00Z"
}
```

### 2.6 Wireflow Template

```json
{
  "id": "wireflow-diagram",
  "name": "Wireflow Diagram",
  "description": "Visualize screen flows with optional wireframe previews and interaction details",
  "category": "wireflow",
  "thumbnail": "data:image/svg+xml;base64,...",
  "layout": {
    "algorithm": "grid",
    "parameters": {
      "maxNodesPerRow": 3
    },
    "spacing": {
      "horizontal": 280,
      "vertical": 200,
      "padding": 24
    },
    "alignment": {
      "horizontal": "center",
      "vertical": "top"
    }
  },
  "fieldMappings": [
    {
      "templateField": "screen_name",
      "jsonPath": "$.screens[*].name",
      "dataType": "string",
      "required": true
    },
    {
      "templateField": "wireframe_image",
      "jsonPath": "$.screens[*].wireframe",
      "dataType": "string",
      "required": false,
      "defaultValue": "",
      "validation": [
        {
          "type": "pattern",
          "value": "^(data:image|https?://)",
          "message": "Wireframe must be base64 data URI or HTTP(S) URL"
        }
      ]
    },
    {
      "templateField": "screen_description",
      "jsonPath": "$.screens[*].description",
      "dataType": "string",
      "required": false
    },
    {
      "templateField": "interactions",
      "jsonPath": "$.screens[*].interactions[*]",
      "dataType": "array",
      "required": false,
      "defaultValue": []
    },
    {
      "templateField": "interaction_element",
      "jsonPath": "$.screens[*].interactions[*].element",
      "dataType": "string",
      "required": false
    },
    {
      "templateField": "interaction_action",
      "jsonPath": "$.screens[*].interactions[*].action",
      "dataType": "string",
      "required": false,
      "validation": [
        {
          "type": "enum",
          "value": ["tap", "swipe", "drag", "pinch", "long-press", "hover", "scroll"],
          "message": "Action must be a valid gesture type"
        }
      ]
    },
    {
      "templateField": "destination_screen",
      "jsonPath": "$.screens[*].interactions[*].destination",
      "dataType": "string",
      "required": false
    }
  ],
  "styling": {
    "nodes": {
      "default": {
        "shape": "rectangle",
        "fill": "#FFFFFF",
        "stroke": "#1A237E",
        "strokeWidth": 3,
        "cornerRadius": 8,
        "width": 240,
        "height": 400,
        "padding": 0,
        "textColor": "#1A237E",
        "fontSize": 14,
        "fontWeight": "medium"
      },
      "byType": {
        "with_wireframe": {
          "shape": "rectangle",
          "fill": "#FFFFFF",
          "stroke": "#1A237E",
          "strokeWidth": 3,
          "cornerRadius": 8,
          "width": 240,
          "height": 400,
          "padding": 0,
          "textColor": "#1A237E",
          "fontSize": 14,
          "fontWeight": "medium"
        },
        "placeholder": {
          "shape": "rectangle",
          "fill": "#F5F5F5",
          "stroke": "#1A237E",
          "strokeWidth": 2,
          "strokeDashArray": [8, 8],
          "cornerRadius": 8,
          "width": 240,
          "height": 400,
          "padding": 20,
          "textColor": "#757575",
          "fontSize": 14,
          "fontWeight": "normal"
        },
        "interaction_hotspot": {
          "shape": "circle",
          "fill": "#03A9F4",
          "stroke": "#01579B",
          "strokeWidth": 2,
          "width": 32,
          "height": 32,
          "padding": 4,
          "textColor": "#FFFFFF",
          "fontSize": 10,
          "fontWeight": "bold"
        }
      }
    },
    "connections": {
      "default": {
        "stroke": "#1A237E",
        "strokeWidth": 3,
        "arrow": "end",
        "routing": "curved"
      },
      "byType": {
        "tap": {
          "stroke": "#03A9F4",
          "strokeWidth": 3,
          "arrow": "end",
          "routing": "curved"
        },
        "swipe": {
          "stroke": "#66BB6A",
          "strokeWidth": 3,
          "arrow": "end",
          "routing": "curved"
        },
        "long_press": {
          "stroke": "#FFA726",
          "strokeWidth": 3,
          "strokeDashArray": [6, 6],
          "arrow": "end",
          "routing": "curved"
        },
        "conditional": {
          "stroke": "#D32F2F",
          "strokeWidth": 2,
          "strokeDashArray": [4, 4],
          "arrow": "end",
          "routing": "curved"
        }
      }
    },
    "colors": {
      "primary": "#1A237E",
      "secondary": "#03A9F4",
      "accent": "#D32F2F",
      "background": "#FFFFFF",
      "text": "#212121",
      "border": "#BDBDBD"
    },
    "typography": {
      "fontFamily": "Roboto",
      "baseFontSize": 14,
      "headingScale": 1.2,
      "lineHeight": 1.4
    }
  },
  "compatibility": [
    {
      "description": "Wireflow JSON structure with optional wireframe images",
      "requiredKeys": ["screens"],
      "optionalKeys": ["project_name", "platform", "metadata"],
      "patterns": [
        {
          "key": "screens",
          "pattern": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "name": { "type": "primitive", "dataType": "string" },
                "wireframe": { "type": "primitive", "dataType": "string" },
                "interactions": {
                  "type": "array",
                  "items": {
                    "type": "object",
                    "properties": {
                      "element": { "type": "primitive", "dataType": "string" },
                      "action": { "type": "primitive", "dataType": "string" },
                      "destination": { "type": "primitive", "dataType": "string" }
                    }
                  }
                }
              }
            }
          }
        }
      ]
    }
  ],
  "version": "1.0.0",
  "author": "System",
  "created": "2025-11-04T00:00:00Z",
  "lastModified": "2025-11-04T00:00:00Z"
}
```

### 2.7 Ecosystem Map Template

```json
{
  "id": "ecosystem-map",
  "name": "Ecosystem Map",
  "description": "Visualize stakeholder relationships, platform interactions, and system connections",
  "category": "ecosystem-map",
  "thumbnail": "data:image/svg+xml;base64,...",
  "layout": {
    "algorithm": "force-directed",
    "parameters": {
      "springTension": 0.25,
      "repulsionForce": 1200,
      "iterations": 400
    },
    "spacing": {
      "horizontal": 220,
      "vertical": 220,
      "padding": 40
    },
    "alignment": {
      "horizontal": "center",
      "vertical": "middle"
    }
  },
  "fieldMappings": [
    {
      "templateField": "entity_name",
      "jsonPath": "$.entities[*].name",
      "dataType": "string",
      "required": true
    },
    {
      "templateField": "entity_type",
      "jsonPath": "$.entities[*].type",
      "dataType": "string",
      "required": true,
      "validation": [
        {
          "type": "enum",
          "value": ["user", "platform", "service", "stakeholder", "partner", "data_source"],
          "message": "Entity type must be: user, platform, service, stakeholder, partner, or data_source"
        }
      ]
    },
    {
      "templateField": "entity_description",
      "jsonPath": "$.entities[*].description",
      "dataType": "string",
      "required": false
    },
    {
      "templateField": "relationships",
      "jsonPath": "$.entities[*].relationships[*]",
      "dataType": "array",
      "required": false,
      "defaultValue": []
    },
    {
      "templateField": "relationship_target",
      "jsonPath": "$.entities[*].relationships[*].to",
      "dataType": "string",
      "required": false
    },
    {
      "templateField": "relationship_type",
      "jsonPath": "$.entities[*].relationships[*].type",
      "dataType": "string",
      "required": false,
      "validation": [
        {
          "type": "enum",
          "value": ["uses", "provides", "depends_on", "integrates", "sends_data", "receives_data"],
          "message": "Relationship type must be predefined interaction type"
        }
      ]
    },
    {
      "templateField": "importance",
      "jsonPath": "$.entities[*].importance",
      "dataType": "number",
      "required": false,
      "defaultValue": 1,
      "validation": [
        {
          "type": "range",
          "value": [1, 5],
          "message": "Importance must be between 1 and 5"
        }
      ]
    }
  ],
  "styling": {
    "nodes": {
      "default": {
        "shape": "circle",
        "fill": "#E3F2FD",
        "stroke": "#1A237E",
        "strokeWidth": 3,
        "width": 120,
        "height": 120,
        "padding": 16,
        "textColor": "#1A237E",
        "fontSize": 13,
        "fontWeight": "medium"
      },
      "byType": {
        "user": {
          "shape": "sticky",
          "fill": "#1A237E",
          "stroke": "#000051",
          "strokeWidth": 0,
          "width": 140,
          "height": 140,
          "padding": 20,
          "textColor": "#FFFFFF",
          "fontSize": 15,
          "fontWeight": "bold"
        },
        "platform": {
          "shape": "rectangle",
          "fill": "#03A9F4",
          "stroke": "#01579B",
          "strokeWidth": 0,
          "cornerRadius": 8,
          "width": 140,
          "padding": 18,
          "textColor": "#FFFFFF",
          "fontSize": 14,
          "fontWeight": "medium"
        },
        "service": {
          "shape": "circle",
          "fill": "#E3F2FD",
          "stroke": "#1A237E",
          "strokeWidth": 3,
          "width": 100,
          "height": 100,
          "padding": 14,
          "textColor": "#1A237E",
          "fontSize": 12,
          "fontWeight": "normal"
        },
        "stakeholder": {
          "shape": "rectangle",
          "fill": "#F3E5F5",
          "stroke": "#6A1B9A",
          "strokeWidth": 2,
          "cornerRadius": 16,
          "width": 120,
          "padding": 16,
          "textColor": "#4A148C",
          "fontSize": 13,
          "fontWeight": "medium"
        },
        "partner": {
          "shape": "rectangle",
          "fill": "#FFF9C4",
          "stroke": "#F57F17",
          "strokeWidth": 2,
          "cornerRadius": 4,
          "width": 120,
          "padding": 14,
          "textColor": "#F57F17",
          "fontSize": 13,
          "fontWeight": "normal"
        },
        "data_source": {
          "shape": "rectangle",
          "fill": "#E8F5E9",
          "stroke": "#2E7D32",
          "strokeWidth": 2,
          "cornerRadius": 4,
          "width": 110,
          "padding": 12,
          "textColor": "#1B5E20",
          "fontSize": 12,
          "fontWeight": "normal"
        }
      }
    },
    "connections": {
      "default": {
        "stroke": "#1A237E",
        "strokeWidth": 2,
        "arrow": "end",
        "routing": "direct"
      },
      "byType": {
        "uses": {
          "stroke": "#03A9F4",
          "strokeWidth": 3,
          "arrow": "end",
          "routing": "direct"
        },
        "provides": {
          "stroke": "#66BB6A",
          "strokeWidth": 3,
          "arrow": "end",
          "routing": "direct"
        },
        "depends_on": {
          "stroke": "#D32F2F",
          "strokeWidth": 2,
          "strokeDashArray": [6, 6],
          "arrow": "end",
          "routing": "direct"
        },
        "integrates": {
          "stroke": "#6A1B9A",
          "strokeWidth": 2,
          "arrow": "both",
          "routing": "curved"
        },
        "sends_data": {
          "stroke": "#FFA726",
          "strokeWidth": 2,
          "arrow": "end",
          "routing": "direct"
        },
        "receives_data": {
          "stroke": "#FFA726",
          "strokeWidth": 2,
          "arrow": "start",
          "routing": "direct"
        }
      }
    },
    "colors": {
      "primary": "#1A237E",
      "secondary": "#03A9F4",
      "accent": "#D32F2F",
      "background": "#FFFFFF",
      "text": "#212121",
      "border": "#BDBDBD"
    },
    "typography": {
      "fontFamily": "Roboto",
      "baseFontSize": 13,
      "headingScale": 1.3,
      "lineHeight": 1.4
    }
  },
  "compatibility": [
    {
      "description": "Ecosystem map with entities and relationships",
      "requiredKeys": ["entities"],
      "optionalKeys": ["ecosystem_name", "focus_area", "metadata"],
      "patterns": [
        {
          "key": "entities",
          "pattern": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "name": { "type": "primitive", "dataType": "string" },
                "type": { "type": "primitive", "dataType": "string" },
                "relationships": {
                  "type": "array",
                  "items": {
                    "type": "object",
                    "properties": {
                      "to": { "type": "primitive", "dataType": "string" },
                      "type": { "type": "primitive", "dataType": "string" }
                    }
                  }
                }
              }
            }
          }
        }
      ]
    }
  ],
  "version": "1.0.0",
  "author": "System",
  "created": "2025-11-04T00:00:00Z",
  "lastModified": "2025-11-04T00:00:00Z"
}
```

### 2.8 Mental Model Template

```json
{
  "id": "mental-model-diagram",
  "name": "Mental Model Diagram",
  "description": "Visualize user cognitive structures and conceptual frameworks with flexible layouts",
  "category": "mental-model",
  "thumbnail": "data:image/svg+xml;base64,...",
  "layout": {
    "algorithm": "force-directed",
    "parameters": {
      "springTension": 0.3,
      "repulsionForce": 800,
      "iterations": 500
    },
    "spacing": {
      "horizontal": 180,
      "vertical": 180,
      "padding": 30
    },
    "alignment": {
      "horizontal": "center",
      "vertical": "middle"
    }
  },
  "fieldMappings": [
    {
      "templateField": "concept_name",
      "jsonPath": "$.concepts[*].name",
      "dataType": "string",
      "required": true
    },
    {
      "templateField": "concept_category",
      "jsonPath": "$.concepts[*].category",
      "dataType": "string",
      "required": false,
      "defaultValue": "concept",
      "validation": [
        {
          "type": "enum",
          "value": ["core_concept", "supporting_concept", "related_concept", "misconception"],
          "message": "Category must be: core_concept, supporting_concept, related_concept, or misconception"
        }
      ]
    },
    {
      "templateField": "user_understanding",
      "jsonPath": "$.concepts[*].userUnderstanding",
      "dataType": "string",
      "required": false
    },
    {
      "templateField": "actual_function",
      "jsonPath": "$.concepts[*].actualFunction",
      "dataType": "string",
      "required": false
    },
    {
      "templateField": "related_concepts",
      "jsonPath": "$.concepts[*].relatedTo[*]",
      "dataType": "array",
      "required": false,
      "defaultValue": []
    },
    {
      "templateField": "relationship_strength",
      "jsonPath": "$.concepts[*].relationships[*].strength",
      "dataType": "number",
      "required": false,
      "defaultValue": 1,
      "validation": [
        {
          "type": "range",
          "value": [1, 5],
          "message": "Relationship strength must be between 1 and 5"
        }
      ]
    },
    {
      "templateField": "relationship_type",
      "jsonPath": "$.concepts[*].relationships[*].type",
      "dataType": "string",
      "required": false,
      "validation": [
        {
          "type": "enum",
          "value": ["is_part_of", "enables", "requires", "similar_to", "opposite_of"],
          "message": "Relationship type must be predefined association type"
        }
      ]
    }
  ],
  "styling": {
    "nodes": {
      "default": {
        "shape": "circle",
        "fill": "#E3F2FD",
        "stroke": "#1A237E",
        "strokeWidth": 2,
        "width": 100,
        "height": 100,
        "padding": 14,
        "textColor": "#1A237E",
        "fontSize": 12,
        "fontWeight": "normal"
      },
      "byType": {
        "core_concept": {
          "shape": "circle",
          "fill": "#1A237E",
          "stroke": "#000051",
          "strokeWidth": 0,
          "width": 160,
          "height": 160,
          "padding": 24,
          "textColor": "#FFFFFF",
          "fontSize": 16,
          "fontWeight": "bold"
        },
        "supporting_concept": {
          "shape": "circle",
          "fill": "#03A9F4",
          "stroke": "#01579B",
          "strokeWidth": 0,
          "width": 120,
          "height": 120,
          "padding": 18,
          "textColor": "#FFFFFF",
          "fontSize": 14,
          "fontWeight": "medium"
        },
        "related_concept": {
          "shape": "circle",
          "fill": "#E3F2FD",
          "stroke": "#1A237E",
          "strokeWidth": 2,
          "width": 100,
          "height": 100,
          "padding": 14,
          "textColor": "#1A237E",
          "fontSize": 12,
          "fontWeight": "normal"
        },
        "misconception": {
          "shape": "circle",
          "fill": "#FFEBEE",
          "stroke": "#D32F2F",
          "strokeWidth": 3,
          "width": 110,
          "height": 110,
          "padding": 16,
          "textColor": "#B71C1C",
          "fontSize": 12,
          "fontWeight": "medium"
        }
      }
    },
    "connections": {
      "default": {
        "stroke": "#1A237E",
        "strokeWidth": 2,
        "arrow": "none",
        "routing": "direct"
      },
      "byType": {
        "is_part_of": {
          "stroke": "#1A237E",
          "strokeWidth": 3,
          "arrow": "end",
          "routing": "direct"
        },
        "enables": {
          "stroke": "#66BB6A",
          "strokeWidth": 2,
          "arrow": "end",
          "routing": "curved"
        },
        "requires": {
          "stroke": "#D32F2F",
          "strokeWidth": 2,
          "arrow": "end",
          "routing": "direct"
        },
        "similar_to": {
          "stroke": "#03A9F4",
          "strokeWidth": 2,
          "strokeDashArray": [5, 5],
          "arrow": "none",
          "routing": "curved"
        },
        "opposite_of": {
          "stroke": "#9E9E9E",
          "strokeWidth": 1,
          "strokeDashArray": [3, 3],
          "arrow": "none",
          "routing": "direct"
        }
      }
    },
    "colors": {
      "primary": "#1A237E",
      "secondary": "#03A9F4",
      "accent": "#D32F2F",
      "background": "#FFFFFF",
      "text": "#212121",
      "border": "#BDBDBD"
    },
    "typography": {
      "fontFamily": "Roboto",
      "baseFontSize": 12,
      "headingScale": 1.4,
      "lineHeight": 1.3
    }
  },
  "compatibility": [
    {
      "description": "Mental model JSON structure with concepts and relationships",
      "requiredKeys": ["concepts"],
      "optionalKeys": ["model_name", "context", "metadata"],
      "patterns": [
        {
          "key": "concepts",
          "pattern": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "name": { "type": "primitive", "dataType": "string" },
                "category": { "type": "primitive", "dataType": "string" },
                "userUnderstanding": { "type": "primitive", "dataType": "string" },
                "relatedTo": { "type": "array" },
                "relationships": {
                  "type": "array",
                  "items": {
                    "type": "object",
                    "properties": {
                      "to": { "type": "primitive", "dataType": "string" },
                      "type": { "type": "primitive", "dataType": "string" },
                      "strength": { "type": "primitive", "dataType": "number" }
                    }
                  }
                }
              }
            }
          }
        }
      ]
    }
  ],
  "version": "1.0.0",
  "author": "System",
  "created": "2025-11-04T00:00:00Z",
  "lastModified": "2025-11-04T00:00:00Z"
}
```

---

This schema documentation provides complete data structures and validation rules for implementation.
