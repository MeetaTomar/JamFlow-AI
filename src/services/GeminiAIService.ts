/**
 * Gemini AI Service
 * Google Gemini API integration for diagram extraction
 */

export interface GeminiConfig {
  apiKey: string;
  endpointUrl: string;
  modelName: string;
  maxTokens: number;
  temperature: number;
  contextLength: number;
}

export interface DiagramDetection {
  type: string;
  title: string;
  description: string;
  confidence: number;
}

export class GeminiAIService {
  private config: GeminiConfig;
  private debugLog: (message: string, data?: any) => void;

  constructor(config: GeminiConfig, debugLog?: (message: string, data?: any) => void) {
    this.config = config;
    this.debugLog = debugLog || ((msg, data) => console.log(msg, data));
  }

  /**
   * Analyze document and detect diagrams
   */
  async analyzeDocument(documentContent: string): Promise<DiagramDetection[]> {
    this.debugLog('GeminiAI: analyzeDocument called, content length: ' + documentContent.length);
    this.debugLog('GeminiAI: First 500 chars of content:', documentContent.substring(0, 500));
    
    // Limit document size to prevent timeouts
    const MAX_CHARS = 100000; // ~100KB
    let content = documentContent;
    
    if (content.length > MAX_CHARS) {
      this.debugLog(`Document too large (${content.length} chars), truncating to ${MAX_CHARS} chars`);
      content = content.substring(0, MAX_CHARS) + '\n\n[Document truncated due to size...]';
    }
    
    const systemPrompt = `You are an expert UX designer and information architect with deep knowledge of UX design artifacts and documentation.

Your task is to carefully analyze documents and identify ALL possible UX diagrams, workflows, and user journeys that can be extracted and visualized.

Look for these specific diagram types:
1. USER FLOWS - Step-by-step sequences showing how users navigate through a system or complete tasks
2. TASK FLOWS - Detailed breakdowns of specific tasks users perform, including decision points
3. CUSTOMER JOURNEYS - End-to-end experiences mapping user actions, emotions, touchpoints, and pain points across time
4. SERVICE BLUEPRINTS - Multi-layer diagrams showing customer actions, frontstage/backstage processes, and support systems
5. EXPERIENCE MAPS - High-level views of user experiences across different stages and channels
6. SITE MAPS - Hierarchical structures showing page organization and navigation

For EACH distinct diagram, user journey, workflow, or process you find in the document:
- Identify the type (user-flow, task-flow, customer-journey, service-blueprint, experience-map, or site-map)
- Extract the title or give it a descriptive name (e.g., "New User Onboarding Flow", "Checkout Process", "Support Ticket Journey")
- Write a brief description of what this diagram represents
- Assign a confidence score (0.0-1.0) based on how clearly defined the diagram is in the document

Be thorough - documents often contain multiple diagrams or journeys. Look for:
- Numbered steps or sequences
- Process descriptions
- User scenarios and workflows  
- Journey stages or phases
- Lists of touchpoints or interactions
- Decision trees or branching paths
- Persona-specific experiences

Return ONLY valid JSON in this exact format:
{
  "diagrams": [
    {
      "type": "user-flow|task-flow|customer-journey|service-blueprint|experience-map|site-map",
      "title": "Specific descriptive title",
      "description": "What this diagram represents and who it involves",
      "confidence": 0.0-1.0
    }
  ]
}

If you find MULTIPLE diagrams, include ALL of them in the array.
If absolutely no diagrams or workflows are present, return: {"diagrams": []}`;

    const userPrompt = `Here is the document to analyze. Please identify ALL UX diagrams, workflows, user journeys, and processes present:

===== DOCUMENT CONTENT =====

${content}

===== END DOCUMENT =====

Analyze the above document thoroughly and return JSON with ALL diagrams you can identify.`;

    this.debugLog('GeminiAI: Sending to API...');
    this.debugLog('GeminiAI: System prompt:', systemPrompt);
    this.debugLog('GeminiAI: User prompt length: ' + userPrompt.length);
    
    const response = await this.callGeminiAPI(systemPrompt, userPrompt);
    
    this.debugLog('GeminiAI: Raw response:', response);
    this.debugLog('GeminiAI: Response length: ' + response.length);
    
    try {
      const result = JSON.parse(response);
      this.debugLog('GeminiAI: Parsed result:', result);
      this.debugLog('GeminiAI: Diagrams found: ' + (result.diagrams?.length || 0));
      return result.diagrams || [];
    } catch (error) {
      this.debugLog('GeminiAI: Failed to parse response:', error);
      this.debugLog('GeminiAI: Raw response was:', response);
      throw new Error('Failed to parse Gemini API response');
    }
  }

  /**
   * Extract specific diagram from document
   */
  async extractDiagram(documentContent: string, diagramType: string, customPrompt?: string): Promise<any> {
    const prompts = this.getDiagramPrompts(diagramType);
    
    let userPrompt: string;
    if (customPrompt) {
      // Special case: if documentContent is the marker, content is already in customPrompt
      if (documentContent === 'FLOWS_ALREADY_IN_PROMPT') {
        userPrompt = `${customPrompt}

IMPORTANT: You must follow the exact JSON schema requirements below.

${prompts.user}`;
      } else {
        const customWithContent = customPrompt.replace('{DOCUMENT_CONTENT}', documentContent);
        userPrompt = `${customWithContent}

IMPORTANT: You must follow the exact JSON schema requirements below.

${prompts.user}`;
      }
    } else {
      userPrompt = prompts.user.replace('{DOCUMENT}', documentContent);
    }
    
    const response = await this.callGeminiAPI(prompts.system, userPrompt);
    
    try {
      return JSON.parse(response);
    } catch (error) {
      throw new Error('Failed to parse diagram data from Gemini');
    }
  }

  /**
   * Call Gemini API with retry logic
   */
  private async callGeminiAPI(
    systemPrompt: string,
    userPrompt: string,
    retries: number = 3
  ): Promise<string> {
    console.log('Gemini API: Starting request...');
    console.log(`Gemini API: Prompt length: ${systemPrompt.length + userPrompt.length} chars`);
    
    // Gemini API request format
    const requestBody = {
      contents: [
        {
          parts: [
            { text: systemPrompt + '\n\n' + userPrompt }
          ]
        }
      ],
      generationConfig: {
        temperature: this.config.temperature,
        maxOutputTokens: this.config.maxTokens,
        responseMimeType: 'application/json'
      }
    };

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        console.log(`Gemini API: Attempt ${attempt}/${retries}`);
        const startTime = Date.now();
        
        // Gemini uses API key in query parameter
        const url = `${this.config.endpointUrl}?key=${this.config.apiKey}`;
        
        console.log('Gemini API: Sending request...');
        
        // Add 30 second timeout
        const fetchPromise = fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestBody)
        });
        
        const timeoutPromise = new Promise<Response>((_, reject) => 
          setTimeout(() => reject(new Error('Request timeout after 30 seconds')), 30000)
        );
        
        const response = await Promise.race([fetchPromise, timeoutPromise]);
        
        const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
        console.log(`Gemini API: Response received in ${elapsed}s - status ${response.status}`);

        if (!response.ok) {
          const errorText = await response.text();
          console.error('Gemini API error response:', errorText);
          
          // Provide user-friendly error messages
          if (response.status === 429) {
            throw new Error('Gemini API rate limit exceeded. Please wait a moment and try again.');
          } else if (response.status === 400) {
            throw new Error('Invalid request format. Please try again or contact support.');
          } else if (response.status === 401 || response.status === 403) {
            throw new Error('Gemini API key is invalid or expired. Please check your configuration.');
          } else if (response.status === 500 || response.status === 502 || response.status === 503) {
            throw new Error('Gemini service is temporarily unavailable. Please try again in a few minutes.');
          } else if (response.status === 504) {
            throw new Error('Request timed out. The document may be too large. Try with a smaller document.');
          } else {
            throw new Error(`Gemini API error (${response.status}). Please try again or contact support.`);
          }
        }

        const result = await response.json() as any;
        console.log('Gemini API: Response received successfully');
        
        // Gemini response format: {candidates: [{content: {parts: [{text: "..."}]}}]}
        if (!result.candidates || !result.candidates[0] || !result.candidates[0].content || !result.candidates[0].content.parts || !result.candidates[0].content.parts[0]) {
          console.error('Gemini API: Invalid response format', result);
          throw new Error('Invalid response format from Gemini API');
        }

        return result.candidates[0].content.parts[0].text;
      } catch (error: any) {
        console.error(`Gemini API: Attempt ${attempt} failed:`, error);
        
        if (attempt === retries) {
          // Add context to network errors
          if (error instanceof TypeError) {
            if (error.message.includes('fetch') || error.message.includes('Failed to fetch')) {
              throw new Error('Cannot connect to Gemini API. Please disconnect from VPN or check your network connection.');
            }
            if (error.message.includes('certificate') || error.message.includes('SSL')) {
              throw new Error('SSL certificate error. Please disconnect from ION VPN and try again.');
            }
          }
          
          // Detect timeout
          if (error.message.includes('timeout')) {
            throw new Error('Request timeout. Please check your network connection or disconnect from VPN.');
          }
          
          // Re-throw the original error if not a network issue
          throw error;
        }
        
        // Exponential backoff
        const delay = Math.pow(2, attempt) * 1000;
        console.log(`Gemini API: Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw new Error('Failed to call Gemini API after retries');
  }

  /**
   * Get prompts for specific diagram types
   */
  private getDiagramPrompts(type: string): { system: string; user: string } {
    const prompts: Record<string, { system: string; user: string }> = {
      'task-flow': {
        system: 'You are a UX designer specializing in task flows. Extract task flow data from documents and convert to FigJam flowchart format.',
        user: `Analyze this document and extract a Task Flow diagram as a flowchart.

A Task Flow shows the steps needed to complete a specific task with linear progression.

Return JSON in this EXACT format:
{
  "type": "task-flow",
  "title": "Brief title",
  "description": "One sentence",
  "data": {
    "userFlow": [
      {
        "id": "start",
        "label": "Start task",
        "type": "start",
        "next": "step1"
      },
      {
        "id": "step1",
        "label": "First action",
        "type": "process",
        "next": "step2"
      },
      {
        "id": "step2",
        "label": "Second action",
        "type": "process",
        "next": "end"
      },
      {
        "id": "end",
        "label": "Task complete",
        "type": "end",
        "next": null
      }
    ]
  }
}

RULES: Same as user-flow. Always include start node, process nodes, end node with proper "next" connections.

Document:
{DOCUMENT}`
      },
      'site-map': {
        system: 'You are a UX designer specializing in information architecture. Extract site structure from documents and convert to FigJam flowchart format.',
        user: `Analyze this document and extract a Site Map / Information Architecture diagram.

A Site Map shows hierarchical page structure.

Return JSON in this EXACT format:
{
  "type": "site-map",
  "title": "Brief title",
  "description": "One sentence",
  "data": {
    "userFlow": [
      {
        "id": "home",
        "label": "Home Page",
        "type": "start",
        "next": "page1"
      },
      {
        "id": "page1",
        "label": "Main Section 1",
        "type": "process",
        "next": "page1a"
      },
      {
        "id": "page1a",
        "label": "Subsection 1A",
        "type": "process",
        "next": null
      }
    ]
  }
}

RULES: Use "start" for homepage, "process" for all pages, connect parent to children with "next".

Document:
{DOCUMENT}`
      },
      'experience-map': {
        system: 'You are a UX researcher specializing in experience mapping. Extract experience data from documents and create comprehensive swimlane-based experience maps.',
        user: `Analyze this document and extract an Experience Map.

CRITICAL: An Experience Map MUST use a SWIMLANE STRUCTURE (like Customer Journey Map), NOT a flowchart.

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

CRITICAL RULES:
- Use "phases" array with swimlane structure
- Each phase has: name, actions, thoughts, emotions, touchpoints, painPoints, opportunities
- Include as many items in each array as needed - touchpoints, actions, thoughts can have multiple entries
- Extract ALL phases from the document - do not limit the number of phases
- This is NOT a flowchart - no "id", "label", "type", "next" fields
- This is a MATRIX/SWIMLANE diagram showing parallel activities across phases

Document:
{DOCUMENT}`
      },
      'service-blueprint': {
        system: 'You are a UX designer specializing in service blueprints. Extract service blueprint data from documents.',
        user: `Analyze this document and extract a Service Blueprint.

A Service Blueprint is a MATRIX showing service layers across journey stages.

Return JSON in this EXACT format:
{
  "type": "service-blueprint",
  "title": "Brief title",
  "description": "One sentence",
  "data": {
    "serviceBlueprint": {
      "stages": [
        {
          "name": "Order Placement",
          "customerActions": ["Browse menu", "Add items", "Checkout"],
          "frontstage": ["Greet customer", "Take order", "Process payment"],
          "backstage": ["Verify inventory", "Send to kitchen"],
          "support": ["Update POS system", "Check stock levels"],
          "evidence": ["Menu", "Receipt", "Confirmation"]
        },
        {
          "name": "Preparation",
          "customerActions": ["Wait", "Receive notification"],
          "frontstage": ["Communicate wait time"],
          "backstage": ["Prepare food", "Quality check"],
          "support": ["Kitchen display system"],
          "evidence": ["Status updates"]
        }
      ]
    }
  }
}

RULES:
- Create as many stages as needed to represent the complete service journey (typically 3-8 stages)
- Each stage has: name, customerActions (array), frontstage (array), backstage (array), support (array), evidence (array)
- Include as many items in each array as needed - do not limit touchpoints or actions
- Layers: Customer Actions → Frontstage (visible to customer) → Backstage (invisible) → Support (systems/processes)

Document:
{DOCUMENT}`
      },
      'customer-journey': {
        system: 'You are a UX designer specializing in customer journey maps. Extract journey map data from documents.',
        user: `Analyze this document and extract a Customer Journey Map.

CRITICAL: Customer Journey Maps use a HORIZONTAL SWIMLANE structure - NOT nested stages format.

A Customer Journey Map is a HORIZONTAL TIMELINE with SWIMLANE ROWS showing:
- PHASES (columns): Journey stages like "Awareness", "Consideration", "Purchase", "Post-Purchase"
- ACTIONS (row): What the user does in each phase
- THOUGHTS (row): What the user thinks/questions
- EMOTIONS (row): How the user feels (emotional states)
- TOUCHPOINTS (row): Where interactions happen (channels, platforms)
- PAIN POINTS (row): Problems and frustrations
- OPPORTUNITIES (row): Areas for improvement

IMPORTANT: Create as many phases as needed to represent the complete journey - do NOT limit to a fixed number.

Return JSON in this EXACT swimlane format:
{
  "type": "customer-journey",
  "title": "Brief title describing the journey",
  "description": "One-sentence description",
  "data": {
    "phases": [
      {
        "name": "Awareness",
        "actions": ["Sees advertisement", "Hears recommendation", "Encounters problem"],
        "touchpoints": ["Social media ads", "Word-of-mouth", "Blog posts", "Search engines"],
        "thoughts": ["What is this?", "Is this for me?", "I have this problem."],
        "emotions": "curious",
        "painPoints": ["Information overload", "Irrelevant ads"],
        "opportunities": ["Targeted advertising", "Clear value proposition"]
      },
      {
        "name": "Consideration",
        "actions": ["Visits website", "Reads product descriptions", "Compares features", "Looks for social proof"],
        "touchpoints": ["Company website", "Product pages", "Review sites", "Forums"],
        "thoughts": ["Does it solve my problem?", "How does it compare?", "What do others think?"],
        "emotions": "neutral",
        "painPoints": ["Confusing information", "Lack of clear comparisons", "Negative reviews"],
        "opportunities": ["Detailed feature breakdowns", "Comparison charts", "Customer testimonials"]
      },
      {
        "name": "Purchase",
        "actions": ["Adds to cart", "Reviews pricing", "Checks shipping options", "Completes payment"],
        "touchpoints": ["E-commerce platform", "Pricing page", "Checkout page", "Payment gateway"],
        "thoughts": ["Is this the best price?", "Can I afford it?", "When will it arrive?"],
        "emotions": "happy",
        "painPoints": ["Unexpected costs", "Complicated checkout", "Limited payment options"],
        "opportunities": ["Transparent pricing", "Streamlined checkout", "Multiple payment methods"]
      }
    ]
  }
}

CRITICAL RULES:
- Use "phases" array (NOT "customerJourney.stages")
- Each phase has: name, actions, touchpoints, thoughts, emotions, painPoints, opportunities
- All fields except name and emotions should be ARRAYS of strings
- Include as many items in each array as needed - touchpoints, actions, thoughts, etc. can have multiple entries
- emotions should be a single string: "happy", "curious", "neutral", "frustrated", "angry", "anxious"
- This creates a SWIMLANE/MATRIX diagram showing parallel activities across phases
- This is NOT a flowchart - no "id", "label", "type", "next" fields
- Extract ALL phases from the document - do not limit the number of phases

Document:
{DOCUMENT}`
      },
      'user-flow': {
        system: 'You are a UX designer specializing in user flows. Extract user flow data from documents and convert to FigJam flowchart format.',
        user: `Analyze this document and extract a User Flow diagram as a flowchart.

A User Flow should include:
- Sequential steps users take
- Decision points (branching with yes/no paths)
- Actions, screens, and processes
- Clear flow connections

Return JSON in this EXACT format with proper flow connections:
{
  "type": "user-flow",
  "title": "Brief title",
  "description": "One sentence",
  "data": {
    "userFlow": [
      {
        "id": "start",
        "label": "Start: User begins task",
        "type": "start",
        "next": "step1"
      },
      {
        "id": "step1",
        "label": "Action or screen name",
        "type": "process",
        "next": "decision1"
      },
      {
        "id": "decision1",
        "label": "User makes choice?",
        "type": "decision",
        "next": {
          "Yes": "step2",
          "No": "step3"
        }
      },
      {
        "id": "step2",
        "label": "Positive path action",
        "type": "process",
        "next": "end1"
      },
      {
        "id": "step3",
        "label": "Alternative path action",
        "type": "process",
        "next": "end1"
      },
      {
        "id": "end1",
        "label": "Task complete",
        "type": "end",
        "next": null
      }
    ]
  }
}

IMPORTANT RULES:
1. Always start with a "start" type node
2. Always end with one or more "end" type nodes
3. Use "process" for actions/screens
4. Use "decision" for yes/no choices (next must be object with "Yes" and "No" keys)
5. Every node MUST have a unique "id"
6. Every node MUST have "next" pointing to another node's id (or null for end nodes)
7. For decisions, use object format: "next": {"Yes": "nodeId", "No": "otherId"}
8. Keep labels concise (max 50 characters)

Document:
{DOCUMENT}`
      }
    };

    return prompts[type] || prompts['user-flow'];
  }

  /**
   * Get prompt template for UI display
   */
  getPromptTemplate(type: string): { systemPrompt: string; userPrompt: string } | null {
    const prompts = this.getDiagramPrompts(type);
    return {
      systemPrompt: prompts.system,
      userPrompt: prompts.user
    };
  }
}
