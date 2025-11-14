/**
 * JSONParser Tests
 * Tests for JSON parsing, validation, and pattern detection
 */

import { JSONParser } from '../src/core/JSONParser';

describe('JSONParser', () => {
  let parser: JSONParser;

  beforeEach(() => {
    parser = new JSONParser();
  });

  describe('parse()', () => {
    it('should parse valid JSON successfully', async () => {
      const json = JSON.stringify({ name: 'Test', value: 123 });
      const result = await parser.parse(json);

      expect(result.success).toBe(true);
      expect(result.data).toEqual({ name: 'Test', value: 123 });
      expect(result.analysis).toBeDefined();
      expect(result.processingTime).toBeGreaterThan(0);
    });

    it('should handle malformed JSON with error', async () => {
      const json = '{ invalid json }';
      const result = await parser.parse(json);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.error?.code).toBe('PARSE_ERROR');
      expect(result.error?.suggestions).toBeInstanceOf(Array);
    });

    it('should reject files that are too large', async () => {
      const largeJson = JSON.stringify({ data: 'x'.repeat(11 * 1024 * 1024) });
      const result = await parser.parse(largeJson);

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('FILE_TOO_LARGE');
    });

    it('should reject JSON with excessive depth', async () => {
      let deepJson = '{"a":';
      for (let i = 0; i < 60; i++) {
        deepJson += '{"b":';
      }
      deepJson += '1';
      for (let i = 0; i < 60; i++) {
        deepJson += '}';
      }
      deepJson += '}';

      const result = await parser.parse(deepJson);

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('MAX_DEPTH_EXCEEDED');
    });

    it('should sanitize BOM from JSON', async () => {
      const jsonWithBOM = '\uFEFF{"name":"Test"}';
      const result = await parser.parse(jsonWithBOM);

      expect(result.success).toBe(true);
      expect(result.data).toEqual({ name: 'Test' });
    });

    it('should trim whitespace from JSON', async () => {
      const json = '  \n  {"name":"Test"}  \n  ';
      const result = await parser.parse(json);

      expect(result.success).toBe(true);
      expect(result.data).toEqual({ name: 'Test' });
    });
  });

  describe('analyzeStructure()', () => {
    it('should analyze flat object structure', () => {
      const data = { a: 1, b: 2, c: 3 };
      const analysis = parser.analyzeStructure(data);

      expect(analysis.depth).toBe(1);
      expect(analysis.objectCount).toBe(1);
      expect(analysis.totalKeys).toBe(3);
      expect(analysis.arrayCount).toBe(0);
    });

    it('should analyze nested object structure', () => {
      const data = {
        level1: {
          level2: {
            level3: 'value',
          },
        },
      };
      const analysis = parser.analyzeStructure(data);

      expect(analysis.depth).toBe(3);
      expect(analysis.objectCount).toBe(3);
    });

    it('should count arrays correctly', () => {
      const data = {
        items: [1, 2, 3],
        nested: {
          moreItems: [4, 5],
        },
      };
      const analysis = parser.analyzeStructure(data);

      expect(analysis.arrayCount).toBe(2);
    });
  });

  describe('detectPatterns()', () => {
    it('should detect user flow pattern', async () => {
      const json = JSON.stringify({
        screens: [
          { id: 'home', name: 'Home', next: 'profile' },
          { id: 'profile', name: 'Profile', next: 'settings' },
        ],
      });
      const result = await parser.parse(json);

      expect(result.success).toBe(true);
      const userFlowPattern = result.analysis?.patterns.find((p) => p.type === 'user-flow');
      expect(userFlowPattern).toBeDefined();
      expect(userFlowPattern?.confidence).toBeGreaterThan(0.8);
    });

    it('should detect task flow pattern', async () => {
      const json = JSON.stringify({
        tasks: [
          { id: 't1', name: 'Login', steps: ['enter email', 'enter password', 'submit'] },
        ],
      });
      const result = await parser.parse(json);

      expect(result.success).toBe(true);
      const taskFlowPattern = result.analysis?.patterns.find((p) => p.type === 'task-flow');
      expect(taskFlowPattern).toBeDefined();
      expect(taskFlowPattern?.confidence).toBeGreaterThan(0.8);
    });

    it('should detect information architecture pattern', async () => {
      const json = JSON.stringify({
        sitemap: {
          home: {
            products: {},
            about: {},
          },
        },
      });
      const result = await parser.parse(json);

      expect(result.success).toBe(true);
      const iaPattern = result.analysis?.patterns.find(
        (p) => p.type === 'information-architecture'
      );
      expect(iaPattern).toBeDefined();
      expect(iaPattern?.confidence).toBeGreaterThan(0.8);
    });

    it('should detect service blueprint pattern', async () => {
      const json = JSON.stringify({
        touchpoints: [
          { id: 'tp1', stage: 'awareness', frontstage: 'Ad', backstage: 'Campaign' },
        ],
      });
      const result = await parser.parse(json);

      expect(result.success).toBe(true);
      const blueprintPattern = result.analysis?.patterns.find(
        (p) => p.type === 'service-blueprint'
      );
      expect(blueprintPattern).toBeDefined();
      expect(blueprintPattern?.confidence).toBeGreaterThan(0.8);
    });

    it('should detect experience map pattern', async () => {
      const json = JSON.stringify({
        phases: [
          { name: 'Awareness', emotions: ['curious'], touchpoints: ['website'] },
        ],
      });
      const result = await parser.parse(json);

      expect(result.success).toBe(true);
      const experiencePattern = result.analysis?.patterns.find(
        (p) => p.type === 'experience-map'
      );
      expect(experiencePattern).toBeDefined();
      expect(experiencePattern?.confidence).toBeGreaterThan(0.8);
    });

    it('should detect wireflow pattern', async () => {
      const json = JSON.stringify({
        screens: [
          { id: 's1', wireframe: 'home.png', interactions: ['tap button'] },
        ],
      });
      const result = await parser.parse(json);

      expect(result.success).toBe(true);
      const wireflowPattern = result.analysis?.patterns.find((p) => p.type === 'wireflow');
      expect(wireflowPattern).toBeDefined();
      expect(wireflowPattern?.confidence).toBeGreaterThan(0.8);
    });

    it('should detect ecosystem map pattern', async () => {
      const json = JSON.stringify({
        entities: [
          { id: 'e1', name: 'Platform', relationships: ['connects to App'] },
        ],
      });
      const result = await parser.parse(json);

      expect(result.success).toBe(true);
      const ecosystemPattern = result.analysis?.patterns.find((p) => p.type === 'ecosystem-map');
      expect(ecosystemPattern).toBeDefined();
      expect(ecosystemPattern?.confidence).toBeGreaterThan(0.8);
    });

    it('should detect mental model pattern', async () => {
      const json = JSON.stringify({
        concepts: [
          { id: 'c1', name: 'Login', relatedTo: ['Security', 'Account'] },
        ],
      });
      const result = await parser.parse(json);

      expect(result.success).toBe(true);
      const mentalModelPattern = result.analysis?.patterns.find((p) => p.type === 'mental-model');
      expect(mentalModelPattern).toBeDefined();
      expect(mentalModelPattern?.confidence).toBeGreaterThan(0.8);
    });

    it('should recommend templates based on patterns', async () => {
      const json = JSON.stringify({
        screens: [
          { id: 'home', next: 'profile' },
        ],
      });
      const result = await parser.parse(json);

      expect(result.success).toBe(true);
      expect(result.analysis?.recommendedTemplates).toBeDefined();
      expect(result.analysis?.recommendedTemplates.length).toBeGreaterThan(0);
      expect(result.analysis?.recommendedTemplates).toContain('user-flow-basic');
    });
  });

  describe('error handling', () => {
    it('should provide helpful suggestions for syntax errors', async () => {
      const json = '{"name": "Test"'; // Missing closing brace
      const result = await parser.parse(json);

      expect(result.success).toBe(false);
      expect(result.error?.suggestions).toBeDefined();
      expect(result.error?.suggestions?.length).toBeGreaterThan(0);
    });

    it('should measure processing time', async () => {
      const json = JSON.stringify({ test: 'data' });
      const result = await parser.parse(json);

      expect(result.processingTime).toBeGreaterThan(0);
      expect(result.processingTime).toBeLessThan(1000); // Should be fast
    });

    it('should estimate memory usage', async () => {
      const json = JSON.stringify({ test: 'data' });
      const result = await parser.parse(json);

      expect(result.success).toBe(true);
      expect(result.memoryUsed).toBeGreaterThan(0);
    });

    it('should handle unexpected end of JSON error', async () => {
      const json = '{"name": "Test", "items": [1, 2'; // Unexpected end
      const result = await parser.parse(json);

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('PARSE_ERROR');
      expect(result.error?.suggestions).toContain('Check for unclosed brackets or braces');
    });

    it('should handle unexpected token error', async () => {
      const json = '{"name" "Test"}'; // Missing colon
      const result = await parser.parse(json);

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('PARSE_ERROR');
      expect(result.error?.suggestions).toBeDefined();
      expect(result.error?.suggestions.length).toBeGreaterThan(0);
    });

    it('should detect patterns with low confidence correctly', async () => {
      const json = JSON.stringify({
        screens: [{ id: 's1' }], // No next/transitions - low confidence
      });
      const result = await parser.parse(json);

      expect(result.success).toBe(true);
      expect(result.analysis?.patterns.length).toBe(0); // Should not detect pattern without flow
    });

    it('should handle empty JSON object', async () => {
      const json = '{}';
      const result = await parser.parse(json);

      expect(result.success).toBe(true);
      expect(result.data).toEqual({});
      expect(result.analysis?.depth).toBe(0); // Empty object has depth 0
      expect(result.analysis?.patterns.length).toBe(0);
    });

    it('should handle JSON array at root level', async () => {
      const json = '[1, 2, 3]';
      const result = await parser.parse(json);

      expect(result.success).toBe(true);
      expect(Array.isArray(result.data)).toBe(true);
      expect(result.analysis?.arrayCount).toBeGreaterThan(0);
    });
  });
});
