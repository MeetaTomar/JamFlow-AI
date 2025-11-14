/**
 * Qwen AI Service - Integration with ION self-hosted Qwen3-32B
 * Handles document analysis and UX diagram extraction
 */

export interface QwenConfig {
  apiKey: string;
  endpointUrl: string;
  modelName: string;
  maxTokens: number;
  temperature: number;
  enableReasoning: boolean;
}

export interface DiagramDetection {
  id: string;
  type: 'service-blueprint' | 'customer-journey' | 'user-flow' | 'task-flow' | 'site-map' | 'experience-map';
  title: string;
  description: string;
  confidence: number;
  jsonData: any;
}

export interface PromptTemplate {
  type: string;
  name: string;
  systemPrompt: string;
  userPrompt: string;
}

export class QwenAIService {
  private config: QwenConfig;
  private promptTemplates: Map<string, PromptTemplate>;

  constructor(config: QwenConfig) {
    this.config = config;
    this.promptTemplates = this.initializePromptTemplates();
  }

  /**
   * Initialize predefined prompt templates for each diagram type
   */
  private initializePromptTemplates(): Map<string, PromptTemplate> {
    const templates = new Map<string, PromptTemplate>();

    // Service Blueprint Template
    templates.set('service-blueprint', {
      type: 'service-blueprint',
      name: 'Service Blueprint',
      systemPrompt: this.config.enableReasoning 
        ? 'You are a UX research expert specializing in service design. Extract service blueprint data from documents.'
        : '/no_think\nYou are a UX research expert specializing in service design. Extract service blueprint data from documents.',
      userPrompt: `Analyze the following document and extract a Service Blueprint diagram.

A Service Blueprint should include:
- Customer Actions: What the customer does
- Frontstage Actions: Visible employee actions
- Backstage Actions: Behind-the-scenes employee actions
- Support Processes: Systems and infrastructure

Return JSON in this exact format:
{
  "type": "service-blueprint",
  "title": "Brief title describing the service",
  "description": "One-sentence description",
  "data": {
    "phases": [
      {
        "name": "Phase name",
        "customerActions": ["Action 1", "Action 2"],
        "frontstageActions": ["Action 1", "Action 2"],
        "backstageActions": ["Action 1", "Action 2"],
        "supportProcesses": ["Process 1", "Process 2"]
      }
    ]
  }
}

Document:
{DOCUMENT_CONTENT}`
    });

    // Customer Journey Map Template
    templates.set('customer-journey', {
      type: 'customer-journey',
      name: 'Customer Journey Map',
      systemPrompt: this.config.enableReasoning
        ? 'You are a UX researcher specializing in customer journey mapping. Extract journey data from documents.'
        : '/no_think\nYou are a UX researcher specializing in customer journey mapping. Extract journey data from documents.',
      userPrompt: `Analyze the following document and extract a Customer Journey Map.

A Customer Journey Map should include:
- Phases: Stages of the journey
- Actions: What the user does
- Thoughts: What the user thinks
- Emotions: How the user feels (positive, neutral, negative)
- Touchpoints: Channels/interfaces used
- Pain Points: Problems encountered
- Opportunities: Areas for improvement

Return JSON in this exact format:
{
  "type": "customer-journey",
  "title": "Brief title describing the journey",
  "description": "One-sentence description",
  "data": {
    "phases": [
      {
        "name": "Phase name",
        "actions": ["Action 1", "Action 2"],
        "thoughts": ["Thought 1", "Thought 2"],
        "emotions": ["positive", "neutral", "negative"],
        "touchpoints": ["Website", "App"],
        "painPoints": ["Pain 1", "Pain 2"],
        "opportunities": ["Opportunity 1"]
      }
    ]
  }
}

Document:
{DOCUMENT_CONTENT}`
    });

    // User Flow Template
    templates.set('user-flow', {
      type: 'user-flow',
      name: 'User Flow Diagram',
      systemPrompt: this.config.enableReasoning
        ? 'You are a UX designer specializing in user flows. Extract user flow data from documents.'
        : '/no_think\nYou are a UX designer specializing in user flows. Extract user flow data from documents.',
      userPrompt: `Analyze the following document and extract a User Flow diagram.

A User Flow should include:
- Sequential steps users take
- Decision points (branching)
- Actions, screens, and processes
- Next step connections

Return JSON in this exact format:
{
  "type": "user-flow",
  "title": "Brief title describing the flow",
  "description": "One-sentence description",
  "data": {
    "userFlow": [
      {
        "id": "1",
        "label": "Step description",
        "type": "start|screen|process|decision|end",
        "next": "2" // or "2,3" for decision points
      }
    ]
  }
}

Rules for 'next' field:
- Single step: "2"
- Decision with multiple paths: "2,3" (comma-separated)
- End step: "" (empty string)

Document:
{DOCUMENT_CONTENT}`
    });

    // Task Flow Template
    templates.set('task-flow', {
      type: 'task-flow',
      name: 'Task Flow',
      systemPrompt: this.config.enableReasoning
        ? 'You are a UX researcher specializing in task analysis. Extract task flow data from documents.'
        : '/no_think\nYou are a UX researcher specializing in task analysis. Extract task flow data from documents.',
      userPrompt: `Analyze the following document and extract a Task Flow diagram.

A Task Flow should include:
- Linear sequence of steps to complete a task
- Actions required at each step
- No decision points (linear only)

Return JSON in this exact format:
{
  "type": "task-flow",
  "title": "Brief title describing the task",
  "description": "One-sentence description",
  "data": {
    "taskFlow": [
      {
        "id": "1",
        "label": "Step description",
        "type": "start|action|end",
        "next": "2"
      }
    ]
  }
}

Document:
{DOCUMENT_CONTENT}`
    });

    // Site Map / Information Architecture Template
    templates.set('site-map', {
      type: 'site-map',
      name: 'Site Map / Information Architecture',
      systemPrompt: this.config.enableReasoning
        ? 'You are an information architect. Extract site structure and IA data from documents.'
        : '/no_think\nYou are an information architect. Extract site structure and IA data from documents.',
      userPrompt: `Analyze the following document and extract a Site Map / Information Architecture diagram.

A Site Map should include:
- Hierarchical page structure
- Parent-child relationships
- Page names and types

Return JSON in this exact format:
{
  "type": "site-map",
  "title": "Brief title describing the site",
  "description": "One-sentence description",
  "data": {
    "nodes": [
      {
        "id": "1",
        "label": "Home",
        "type": "page",
        "parent": null,
        "children": ["2", "3"]
      },
      {
        "id": "2",
        "label": "Products",
        "type": "page",
        "parent": "1",
        "children": ["4", "5"]
      }
    ]
  }
}

Document:
{DOCUMENT_CONTENT}`
    });

    // Experience Map Template
    templates.set('experience-map', {
      type: 'experience-map',
      name: 'Experience Map',
      systemPrompt: this.config.enableReasoning
        ? 'You are a UX researcher specializing in experience mapping. Extract experience data from documents and create comprehensive swimlane-based experience maps.'
        : '/no_think\nYou are a UX researcher specializing in experience mapping. Extract experience data from documents and create comprehensive swimlane-based experience maps.',
      userPrompt: `Analyze the following document and extract an Experience Map.

CRITICAL: An Experience Map MUST use the SAME SWIMLANE STRUCTURE as a Customer Journey Map.

An Experience Map is a HORIZONTAL TIMELINE with SWIMLANE ROWS showing:
- PHASES (columns): Broad stages like "Discover", "Explore", "Engage", "Use", "Support"
- ACTIONS (row): Generic user behaviors in each phase
- THOUGHTS (row): Common questions and mental models
- EMOTIONS (row): Emotional states (positive/neutral/negative)
- TOUCHPOINTS (row): All interaction channels (digital, physical, human)
- PAIN POINTS (row): Common frustrations
- OPPORTUNITIES (row): Areas for improvement

Return JSON in this EXACT swimlane format:
{
  "type": "experience-map",
  "title": "Brief title describing the experience",
  "description": "One-sentence description",
  "data": {
    "phases": [
      {
        "name": "Discovery",
        "actions": ["Search for solutions", "Ask peers for recommendations", "Browse review sites"],
        "thoughts": ["What options exist?", "Which one fits my needs?", "Can I trust this?"],
        "emotions": "curious",
        "touchpoints": ["Search engines", "Social media", "Word of mouth", "Review sites"],
        "painPoints": ["Information overload", "Conflicting reviews", "Unclear pricing"],
        "opportunities": ["Clearer comparison tools", "Verified reviews", "Transparent pricing"]
      },
      {
        "name": "Evaluation",
        "actions": ["Compare features", "Read documentation", "Try demos"],
        "thoughts": ["Is this worth the investment?", "Will this solve my problem?"],
        "emotions": "skeptical",
        "touchpoints": ["Product website", "Demo videos", "Trial accounts"],
        "painPoints": ["Complex features", "Hidden costs", "Time-consuming trials"],
        "opportunities": ["Simplified onboarding", "Clear feature comparison", "Risk-free trials"]
      },
      {
        "name": "First Use",
        "actions": ["Set up account", "Learn interface", "Complete first task"],
        "thoughts": ["This seems complicated", "Am I doing this right?"],
        "emotions": "anxious",
        "touchpoints": ["Mobile app", "Desktop app", "Help documentation", "Tutorial videos"],
        "painPoints": ["Steep learning curve", "Confusing navigation", "Lack of guidance"],
        "opportunities": ["Interactive tutorials", "Contextual help", "Quick-start guides"]
      }
    ]
  }
}

Document:
{DOCUMENT_CONTENT}`
    });

    return templates;
  }

  /**
   * Analyze document and detect all possible UX diagrams
   */
  async analyzeDocument(documentContent: string): Promise<DiagramDetection[]> {
    const systemPrompt = this.config.enableReasoning
      ? 'You are a UX research expert. Analyze documents and detect all possible UX diagrams that can be extracted.'
      : '/no_think\nYou are a UX research expert. Analyze documents and detect all possible UX diagrams that can be extracted.';

    const userPrompt = `Analyze the following document and identify ALL UX diagrams that can be extracted.

Possible diagram types:
1. service-blueprint: Customer actions, frontstage/backstage processes
2. customer-journey: Journey phases with emotions, touchpoints, pain points
3. user-flow: Step-by-step user paths with decision points
4. task-flow: Linear task completion steps
5. site-map: Hierarchical information architecture
6. experience-map: Generic experience across touchpoints

For each detected diagram, provide:
- type: diagram type
- title: Descriptive title (e.g., "Login Flow", "Checkout Journey")
- description: One-sentence context
- confidence: 0.0-1.0 (how confident you are this diagram exists)

Return JSON array in this exact format:
{
  "detections": [
    {
      "type": "user-flow",
      "title": "Login and Authentication Flow",
      "description": "User authentication process with email and Google SSO options",
      "confidence": 0.95
    }
  ]
}

Only include diagrams with confidence >= 0.7.
If multiple diagrams of the same type exist, create separate entries with specific titles.

Document:
${documentContent}`;

    try {
      const response = await this.callQwenAPI(systemPrompt, userPrompt);
      console.log('Qwen analyzeDocument response (first 500 chars):', response.substring(0, 500));
      
      const result = JSON.parse(response);
      
      if (!result.detections || !Array.isArray(result.detections)) {
        console.error('Invalid response structure. Expected {detections: [...]}. Got:', result);
        throw new Error('Response missing detections array');
      }
      
      return result.detections.map((detection: any, index: number) => ({
        id: `diagram-${index + 1}`,
        type: detection.type,
        title: detection.title,
        description: detection.description,
        confidence: detection.confidence,
        jsonData: null // Will be populated when user selects this diagram
      }));
    } catch (error) {
      console.error('Error analyzing document:', error);
      
      // Try to provide more specific error information
      let errorMessage = 'Unknown error';
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }
      
      throw new Error(`Failed to analyze document: ${errorMessage}`);
    }
  }

  /**
   * Extract specific diagram using selected template prompt
   */
  async extractDiagram(
    documentContent: string,
    diagramType: string,
    customPrompt?: string
  ): Promise<any> {
    const template = this.promptTemplates.get(diagramType);
    if (!template) {
      throw new Error(`Unknown diagram type: ${diagramType}`);
    }

    const systemPrompt = template.systemPrompt;
    const userPrompt = customPrompt 
      ? customPrompt.replace('{DOCUMENT_CONTENT}', documentContent)
      : template.userPrompt.replace('{DOCUMENT_CONTENT}', documentContent);

    try {
      const response = await this.callQwenAPI(systemPrompt, userPrompt);
      return JSON.parse(response);
    } catch (error) {
      console.error('Error extracting diagram:', error);
      throw new Error(`Failed to extract diagram: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get prompt template for a specific diagram type
   */
  getPromptTemplate(diagramType: string): PromptTemplate | undefined {
    return this.promptTemplates.get(diagramType);
  }

  /**
   * Get all available prompt templates
   */
  getAllPromptTemplates(): PromptTemplate[] {
    return Array.from(this.promptTemplates.values());
  }

  /**
   * Call Qwen API with retry logic
   */
  private async callQwenAPI(
    systemPrompt: string,
    userPrompt: string,
    retries: number = 3
  ): Promise<string> {
    const requestBody = {
      model: this.config.modelName,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: this.config.maxTokens,
      temperature: this.config.temperature,
      response_format: { type: 'json_object' }
    };

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const response = await fetch(this.config.endpointUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
          const errorText = await response.text();
          
          // Provide user-friendly error messages
          if (response.status === 403) {
            if (errorText.includes('Missing Authentication Token')) {
              throw new Error('Network access denied. Please connect to ION VPN and try again.');
            } else if (errorText.includes('Invalid key=value pair') || errorText.includes('Authorization')) {
              throw new Error('API authentication failed. Please contact IT support.');
            } else {
              throw new Error('Access denied. Ensure you are connected to ION VPN.');
            }
          } else if (response.status === 401) {
            throw new Error('API key is invalid or expired. Please contact IT support.');
          } else if (response.status === 429) {
            throw new Error('Rate limit exceeded. Please wait a moment and try again.');
          } else if (response.status === 500 || response.status === 502 || response.status === 503) {
            throw new Error('AI service is temporarily unavailable. Please try again in a few minutes.');
          } else if (response.status === 504) {
            throw new Error('Request timed out. The document may be too large. Try with a smaller document.');
          } else {
            throw new Error(`AI service error (${response.status}). Please try again or contact support.`);
          }
        }

        const result = await response.json() as any;
        
        if (!result.choices || !result.choices[0] || !result.choices[0].message) {
          throw new Error('Invalid response format from Qwen API');
        }

        return result.choices[0].message.content;
      } catch (error) {
        if (attempt === retries) {
          // Add context to network errors
          if (error instanceof TypeError && error.message.includes('fetch')) {
            throw new Error('Cannot connect to AI service. Please check your network connection and VPN status.');
          }
          throw error;
        }
        
        // Exponential backoff
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw new Error('Failed to call Qwen API after retries');
  }
}
