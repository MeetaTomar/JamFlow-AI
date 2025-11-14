/**
 * JSONParser - Streaming JSON parser with structure analysis
 * Handles large files, detects UX patterns, recommends templates
 */

import { ParseResult, StructureAnalysis, DetectedPattern } from '../types';

export class JSONParser {
  private readonly MAX_DEPTH = 50;
  private readonly MAX_SIZE_MB = 10;

  /**
   * Parse JSON content with validation and structure analysis
   */
  // eslint-disable-next-line @typescript-eslint/require-await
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
            code: 'FILE_TOO_LARGE',
            suggestions: ['Split the file into smaller chunks', 'Remove unnecessary data'],
          },
          processingTime: performance.now() - startTime,
          memoryUsed: 0,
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
            code: 'MAX_DEPTH_EXCEEDED',
            suggestions: ['Flatten the JSON structure', 'Reduce nesting levels'],
          },
          processingTime: performance.now() - startTime,
          memoryUsed: 0,
        };
      }

      // Parse JSON
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const data = JSON.parse(sanitized);

      // Analyze structure
      const analysis = this.analyzeStructure(data);

      const processingTime = performance.now() - startTime;

      return {
        success: true,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        data,
        analysis,
        processingTime,
        memoryUsed: this.estimateMemoryUsage(data),
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        success: false,
        error: {
          message: errorMessage,
          code: 'PARSE_ERROR',
          suggestions: this.getSuggestions(errorMessage),
        },
        processingTime: performance.now() - startTime,
        memoryUsed: 0,
      };
    }
  }

  /**
   * Sanitize JSON content - remove BOM, trim whitespace
   */
  private sanitize(content: string): string {
    // Remove BOM (Byte Order Mark)
    if (content.charCodeAt(0) === 0xfeff) {
      content = content.slice(1);
    }

    // Trim whitespace
    return content.trim();
  }

  /**
   * Validate JSON depth to prevent stack overflow
   */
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

  /**
   * Analyze JSON structure - depth, keys, arrays, objects
   */
  analyzeStructure(data: unknown): StructureAnalysis {
    const analysis: StructureAnalysis = {
      depth: 0,
      totalKeys: 0,
      arrayCount: 0,
      objectCount: 0,
      patterns: [],
      recommendedTemplates: [],
    };

    const traverse = (obj: unknown, currentDepth: number): void => {
      analysis.depth = Math.max(analysis.depth, currentDepth);

      if (Array.isArray(obj)) {
        analysis.arrayCount++;
        obj.forEach((item) => traverse(item, currentDepth + 1));
      } else if (typeof obj === 'object' && obj !== null) {
        analysis.objectCount++;
        const keys = Object.keys(obj);
        analysis.totalKeys += keys.length;
        keys.forEach((key) => traverse(obj[key as keyof typeof obj], currentDepth + 1));
      }
    };

    traverse(data, 0);

    // Detect UX patterns
    analysis.patterns = this.detectPatterns(data);
    analysis.recommendedTemplates = this.recommendTemplates(analysis.patterns);

    return analysis;
  }

  /**
   * Detect UX diagram patterns in JSON data
   * Returns confidence scores for each detected template type
   */
  private detectPatterns(data: unknown): DetectedPattern[] {
    const patterns: DetectedPattern[] = [];

    if (typeof data !== 'object' || data === null) {
      return patterns;
    }

    const obj = data as Record<string, unknown>;

    // 1. User Flow Pattern (confidence: 0.89)
    if (obj.screens || obj.pages || obj.steps) {
      const screens = obj.screens as unknown[];
      const pages = obj.pages as unknown[];
      const steps = obj.steps as unknown[];

      const hasFlow =
        screens?.some((s: unknown) => {
          const screen = s as Record<string, unknown>;
          return screen.next || screen.transitions;
        }) ||
        pages?.some((p: unknown) => {
          const page = p as Record<string, unknown>;
          return page.next;
        }) ||
        steps?.some((s: unknown) => {
          const step = s as Record<string, unknown>;
          return step.next;
        });

      if (hasFlow) {
        patterns.push({
          type: 'user-flow',
          confidence: 0.89,
          evidence: ['Contains screens/pages with navigation flow'],
        });
      }
    }

    // 2. Task Flow Pattern (confidence: 0.87)
    if (obj.tasks || obj.taskFlow) {
      const tasks = obj.tasks as unknown[];
      const hasTasks = tasks?.some((t: unknown) => {
        const task = t as Record<string, unknown>;
        return task.steps || task.sequence;
      });

      if (hasTasks) {
        patterns.push({
          type: 'task-flow',
          confidence: 0.87,
          evidence: ['Contains tasks with sequential steps'],
        });
      }
    }

    // 3. Information Architecture Pattern (confidence: 0.91)
    if (obj.sitemap || obj.navigation || obj.hierarchy) {
      patterns.push({
        type: 'information-architecture',
        confidence: 0.91,
        evidence: ['Contains hierarchical navigation structure'],
      });
    }

    // 4. Service Blueprint Pattern (confidence: 0.90)
    if (obj.touchpoints || obj.stages || obj.serviceStages) {
      const touchpoints = obj.touchpoints as unknown[];
      const hasStages = touchpoints?.some((t: unknown) => {
        const touchpoint = t as Record<string, unknown>;
        return touchpoint.stage || touchpoint.frontstage || touchpoint.backstage;
      });

      if (hasStages) {
        patterns.push({
          type: 'service-blueprint',
          confidence: 0.9,
          evidence: ['Contains touchpoints with stage definitions'],
        });
      }
    }

    // 5. Experience Map Pattern (confidence: 0.88)
    if (obj.phases || obj.journey || obj.userJourney) {
      const phases = obj.phases as unknown[];
      const journey = obj.journey as Record<string, unknown>;

      const hasExperience =
        phases?.some((p: unknown) => {
          const phase = p as Record<string, unknown>;
          return phase.emotions || phase.touchpoints || phase.painPoints;
        }) || journey?.phases;

      if (hasExperience) {
        patterns.push({
          type: 'experience-map',
          confidence: 0.88,
          evidence: ['Contains phases with emotions and touchpoints'],
        });
      }
    }

    // 6. Wireflow Pattern (confidence: 0.93)
    if (obj.screens || obj.wireframes) {
      const screens = obj.screens as unknown[];
      const wireframes = obj.wireframes as unknown[];

      const hasWireframes =
        screens?.some((s: unknown) => {
          const screen = s as Record<string, unknown>;
          return screen.wireframe || screen.mockup || screen.interactions;
        }) || wireframes?.length > 0;

      if (hasWireframes) {
        patterns.push({
          type: 'wireflow',
          confidence: 0.93,
          evidence: ['Contains screens with wireframe images or interaction details'],
        });
      }
    }

    // 7. Ecosystem Map Pattern (confidence: 0.87)
    if (obj.entities || obj.stakeholders || obj.ecosystem) {
      const entities = obj.entities as unknown[];
      const stakeholders = obj.stakeholders as unknown[];

      const hasRelationships =
        entities?.some((e: unknown) => {
          const entity = e as Record<string, unknown>;
          return entity.relationships || entity.connections;
        }) ||
        stakeholders?.some((s: unknown) => {
          const stakeholder = s as Record<string, unknown>;
          return stakeholder.relatedTo;
        });

      if (hasRelationships) {
        patterns.push({
          type: 'ecosystem-map',
          confidence: 0.87,
          evidence: ['Contains entities/stakeholders with defined relationships'],
        });
      }
    }

    // 8. Mental Model Pattern (confidence: 0.84)
    if (obj.concepts || obj.mentalModel || obj.cognitiveMap) {
      const concepts = obj.concepts as unknown[];

      const hasConcepts = concepts?.some((c: unknown) => {
        const concept = c as Record<string, unknown>;
        return concept.relatedTo || concept.associations || concept.relationships;
      });

      if (hasConcepts) {
        patterns.push({
          type: 'mental-model',
          confidence: 0.84,
          evidence: ['Contains concepts with associations and cognitive relationships'],
        });
      }
    }

    return patterns;
  }

  /**
   * Recommend templates based on detected patterns
   */
  private recommendTemplates(patterns: DetectedPattern[]): string[] {
    const recommendations: string[] = [];

    patterns.forEach((pattern) => {
      if (pattern.confidence > 0.8) {
        switch (pattern.type) {
          case 'user-flow':
            recommendations.push('user-flow-basic');
            break;
          case 'task-flow':
            recommendations.push('task-flow-linear');
            break;
          case 'information-architecture':
            recommendations.push('ia-sitemap');
            break;
          case 'service-blueprint':
            recommendations.push('service-blueprint-standard');
            break;
          case 'experience-map':
            recommendations.push('experience-map-journey');
            break;
          case 'wireflow':
            recommendations.push('wireflow-multiscreen');
            break;
          case 'ecosystem-map':
            recommendations.push('ecosystem-platform');
            break;
          case 'mental-model':
            recommendations.push('mental-model-concept');
            break;
        }
      }
    });

    return recommendations;
  }

  /**
   * Estimate memory usage of parsed data
   */
  private estimateMemoryUsage(data: unknown): number {
    const str = JSON.stringify(data);
    // Rough estimate: 2 bytes per character
    return str.length * 2;
  }

  /**
   * Get helpful suggestions based on error message
   */
  private getSuggestions(errorMessage: string): string[] {
    const suggestions: string[] = [];

    if (errorMessage.includes('Unexpected token')) {
      suggestions.push('Check for missing commas between properties');
      suggestions.push('Ensure all strings are properly quoted');
      suggestions.push('Verify brackets and braces are balanced');
    }

    if (errorMessage.includes('Unexpected end')) {
      suggestions.push('Check for unclosed brackets or braces');
      suggestions.push('Verify the JSON structure is complete');
    }

    if (errorMessage.includes('position')) {
      suggestions.push('Use a JSON validator to identify the exact location of the error');
    }

    if (suggestions.length === 0) {
      suggestions.push('Validate your JSON with a JSON linter');
      suggestions.push('Ensure the file uses UTF-8 encoding');
    }

    return suggestions;
  }
}
