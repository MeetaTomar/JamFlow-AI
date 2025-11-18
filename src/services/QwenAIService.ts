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
        ? 'You MUST return ONLY valid JSON matching the EXACT schema provided. Do NOT create nested "serviceBlueprint" or "data" objects.'
        : '/no_think\nYou MUST return ONLY valid JSON matching the EXACT schema provided. Do NOT create nested "serviceBlueprint" or "data" objects.',
      userPrompt: `YOU ARE CREATING A SERVICE BLUEPRINT FOR: FX Order Management (Foreign Exchange Trade Execution)

CONTEXT: This is for a financial services platform handling foreign exchange trades from quote to settlement.

MANDATORY CONTENT REQUIREMENTS:
- Title: "FX Order Management Service Blueprint"
- Domain: Financial Services / Foreign Exchange Trading
- Phases (5-7): Order Initiation → Quote Generation → Trade Execution → Confirmation & Verification → Settlement Processing → Post-Trade Reconciliation → Exception Handling
- Customer Actions: Trader actions (request quote, review rates, submit order, monitor execution, confirm settlement)
- Frontstage: Trading platform UI (rate display, order entry, execution dashboard, confirmation screens)
- Backstage: Trading operations (market data feeds, order routing, matching engine, settlement processing)
- Support: Systems (pricing engine, risk management, compliance, settlement system, reconciliation tools)

ABSOLUTE FORMAT REQUIREMENTS:
1. Return ONLY raw JSON - NO markdown, NO code blocks, NO explanations
2. Top-level keys MUST be EXACTLY: "type", "title", "description", "swimlanes"
3. FORBIDDEN: Do NOT create "serviceBlueprint", "data", or any wrapper objects
4. FORBIDDEN: Do NOT use "journeyPhases" or "swimLanes" - use "swimlanes" (lowercase)
5. Each swimlane MUST have: name, customerActions, frontstageActions, backstageActions, supportProcesses (all arrays)

EXACT OUTPUT STRUCTURE - COPY THIS:
{
  "type": "service-blueprint",
  "title": "FX Order Management Service Blueprint",
  "description": "Foreign exchange trade lifecycle from quote request to settlement",
  "swimlanes": [
    {
      "name": "Quote Request",
      "customerActions": ["Access trading platform", "Request FX quote for currency pair", "Specify trade amount and direction"],
      "frontstageActions": ["Display currency pair selector", "Show real-time exchange rates", "Present quote with validity period"],
      "backstageActions": ["Fetch live market data", "Calculate bid-ask spread", "Check trader credit limits", "Generate quote ID"],
      "supportProcesses": ["Market data feed (Reuters/Bloomberg)", "Pricing engine", "Credit management system", "Risk calculation engine"]
    },
    {
      "name": "Trade Execution",
      "customerActions": ["Review quote terms", "Submit trade order", "Receive execution confirmation"],
      "frontstageActions": ["Order entry screen", "Real-time execution status", "Trade confirmation display"],
      "backstageActions": ["Route order to execution venue", "Match with counterparty", "Lock exchange rate", "Generate trade ticket"],
      "supportProcesses": ["Order management system", "Trading platform", "Matching engine", "Compliance validation"]
    }
  ]
}

GENERATE 6 SWIMLANES with FX trading content. Response MUST start with: { "type": "service-blueprint"`
    });

    // Customer Journey Map Template
    templates.set('customer-journey', {
      type: 'customer-journey',
      name: 'Customer Journey Map',
      systemPrompt: this.config.enableReasoning
        ? 'You are a UX researcher specializing in customer journey mapping. You respond ONLY with valid JSON in the exact format specified.'
        : '/no_think\nYou are a UX researcher specializing in customer journey mapping. You respond ONLY with valid JSON in the exact format specified.',
      userPrompt: `Create a Customer Journey Map for an e-commerce shopping experience with 4-5 phases.

CRITICAL: Return ONLY valid JSON. Do NOT include any markdown, explanations, or additional text.
CRITICAL: The JSON MUST match this EXACT structure with these EXACT field names:

{
  "type": "customer-journey",
  "title": "E-commerce Shopping Journey",
  "description": "Customer experience purchasing products online",
  "phases": [
    {
      "name": "Discovery",
      "actions": ["Search for products", "Browse categories"],
      "thoughts": ["What are my options?", "Which is best for me?"],
      "emotions": ["curious", "excited"],
      "touchpoints": ["Search engine", "Website"],
      "painPoints": ["Too many options", "Unclear pricing"],
      "opportunities": ["Better filtering", "Comparison tools"]
    },
    {
      "name": "Evaluation",
      "actions": ["Read reviews", "Compare prices"],
      "thoughts": ["Is this trustworthy?", "Is this worth it?"],
      "emotions": ["skeptical", "hopeful"],
      "touchpoints": ["Product page", "Review section"],
      "painPoints": ["Fake reviews", "Hidden costs"],
      "opportunities": ["Verified reviews", "Transparent pricing"]
    }
  ]
}

Generate 4-5 complete phases following this EXACT structure. Use these field names: type, title, description, phases (array of objects with: name, actions, thoughts, emotions, touchpoints, painPoints, opportunities).`
    });

    // User Flow Template
    templates.set('user-flow', {
      type: 'user-flow',
      name: 'User Flow Diagram',
      systemPrompt: this.config.enableReasoning
        ? 'You are a UX designer specializing in user flows. Extract user flow data from documents.'
        : '/no_think\nYou are a UX designer specializing in user flows. Extract user flow data from documents.',
      userPrompt: `Analyze the following document and extract a User Flow diagram.

CRITICAL: Your goal is to IMPROVE the diagram while PRESERVING ALL INFORMATION and CONTEXT.

TEXT CLEANING - NORMALIZE ALL CONTENT:
1. Replace ALL special whitespace characters (non-breaking spaces, tabs, unusual Unicode spaces) with regular spaces
2. Remove malformed Unicode characters like â¨, â, â, etc.
3. Clean up any encoding artifacts or mojibake
4. Normalize all text to clean UTF-8
5. Example: "Bronzeâ¨Deployment" → "Bronze Deployment"
6. Example: "Designâ¨PM" → "Design PM"
7. Keep intentional newlines (\\n) but remove accidental special characters

ANNOTATION RECOGNITION - DO NOT CREATE SEPARATE NODES FOR ANNOTATIONS:
1. Text in parentheses like "(Project Team touch base: Design PM Dev)" is CONTEXT, not a separate node
2. Text in dashes like "--Resource gap--" is an ANNOTATION, not a separate node
3. Keep annotations as part of the label they appear in
4. Example: "Environment Design QA --Resource gap--" → ONE node with label "Environment Design QA (Resource gap)"
5. Example: "Get in touch with Design Team (Project Team touch base: Design PM Dev) --Resource gap--" → ONE node
6. DO NOT extract "Resource gap" as a separate orphaned node

MULTI-USER/MULTI-ROLE DETECTION:
- If you see role names like "PM", "TECH", "Admin", "Customer", "Designer" as separate nodes: these are DIFFERENT USER TYPES
- DO NOT merge all users into generic "User" - preserve the specific roles  
- If multiple user types exist, specify them in labels: "PM clicks...", "Tech lead navigates...", "Designer reviews..."
- For role-based flows, create a START DECISION that routes by role

DECISION BRANCH LABEL RECOGNITION:
- If you see standalone nodes with labels like "YES", "NO", "Cancel", "Continue", "Approve", "Reject"
- These are DECISION BRANCH LABELS, not separate process nodes
- DO NOT create separate nodes for these - integrate them into the decision node's "next" object
- Example: Node "YES" → delete this node, use "YES" as a key in the decision's next: {{"YES": "target-id"}}
- Example: Node "NO" → delete this node, use "NO" as a key in the decision's next: {{"NO": "target-id"}}

VALIDATION RULES - ENFORCE CONNECTIVITY:
1. EVERY node (except START) MUST have at least ONE incoming connection
2. If a node has NO incoming connections → it's ORPHANED and MUST BE DELETED
3. After building the flow, validate: Can I reach EVERY node by starting at the START node?
4. If NO → that node is ORPHANED → DELETE IT (don't leave it in the output)
5. Standalone labels like "YES", "NO" with next: null → DELETE (they're branch labels, not nodes)
6. Nodes that are just annotations (e.g., "Resource gap", "Design PM Dev") → DELETE (they're context, not steps)
7. FINAL CHECK: Walk the graph from START. Any node you can't reach? DELETE IT.

Example orphaned nodes to DELETE:
- "YES" (standalone) → DELETE, use in decision's next: {{"YES": "target-id"}}
- "NO" (standalone) → DELETE, use in decision's next: {{"NO": "target-id"}}
- "Resource gap" (standalone) → DELETE, it's an annotation from another node's label
- Any node with next: null that's NOT the final end step → DELETE or connect it

SEMANTIC CONNECTION RULES - UNDERSTAND THE WORKFLOW CONTEXT:
1. Look for THEMATIC RELATIONSHIPS between disconnected subgraphs
2. If you see nodes about "Audit", "Metrics", "Deployment" - these are likely the MAIN WORKFLOW
3. If you see nodes about "PM", "TECH", "Read guide", "ION Web" - these are likely ONBOARDING/SETUP steps
4. CONNECT setup steps TO the main workflow logically (e.g., after setup → audit begins)
5. Think: "What happens AFTER this step in the real workflow?" to find connections
6. EVERY node must be reachable from START - no orphaned subgraphs

INTELLIGENT MERGING STRATEGY:
- If disconnected subgraphs have semantic relationship, connect them logically
- Example: "ION Web check" (setup) should lead to "Audit" (main workflow) if YES
- Example: "PM/TECH onboarding" → "Read guide" → "ION Web check" → "Audit what you have" → "Metrics" → ... → "Deployment"
- Decision nodes with YES/NO should route to different meaningful paths
- End nodes should only appear when the workflow truly ends

DO NOT DELETE MEANINGFUL NODES - EVERY original node represents important information:
- If a node seems disconnected, find where it fits semantically
- If a node is just a branch label (YES/NO/Continue/Cancel), DELETE it and use as decision branch key
- Preserve all domain-specific context (e.g., "Resource gap", "Design PM Dev", "ION Web")

Example for Bronze.json context (Design System Onboarding → Audit → Deployment):
1. Start: "User identifies role" (decision) → {{"PM": "pm-setup", "Tech": "tech-setup"}}
2. PM setup: "PM contacts Design Team" → "read-guide"
3. Tech setup: "Tech contacts Design Team" → "read-guide" (merges with PM)
4. Both: "Read the guide" → "check-ion-web"
5. Decision: "Are you using ION Web?" (decision) → {{"YES": "check-ds", "NO": "audit"}}
   - DO NOT create separate "YES" or "NO" nodes!
6. If YES: "Check if Design System enabled" → "audit" (merge to main flow)
7. Main workflow: "Audit what you have" → "Check metrics compliance" → "Setup environment" → "Validate feedback" → "Go/No-Go decision" → "Bronze Deployment" (end)

FINAL VALIDATION CHECKLIST:
✓ Every node except START has incoming connections
✓ No orphaned nodes (all reachable from START)
✓ No standalone "YES", "NO", "Cancel", "Continue" nodes
✓ All decision branches point to meaningful nodes
✓ Flow represents complete end-to-end process

PERSPECTIVE: Third person
- Single user type: "User clicks login", "User enters email"
- Multiple user types: "PM contacts design team", "Tech lead reviews system"

Return JSON in this exact format:
{
  "type": "user-flow",
  "title": "Brief title describing the COMPLETE workflow",
  "description": "One-sentence description of the end-to-end process",
  "data": {
    "userFlow": [
      {
        "id": "1",
        "label": "Step description (preserve original context)",
        "type": "start|screen|process|decision|end",
        "next": "2" // OR {{"PM": "pm-id", "Tech": "tech-id", "Yes": "yes-id", "No": "no-id"}} for decisions
      }
    ]
  }
}

Rules for 'next' field:
- Process/screen: "next-id" (string)
- Decision: {{"Option1": "id1", "Option2": "id2"}} (object with branch labels)
- End step: null (only for true termination points)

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

CRITICAL EVALUATION - Is this actually a Task Flow?
Task Flows are STRICTLY LINEAR (no branching, no decisions, no multiple user types).
If you detect ANY of the following, this is NOT a Task Flow - return an error message:
- Multiple user roles (PM, TECH, Admin, etc.) → This is a USER FLOW
- Decision branches (YES/NO, if/then paths) → This is a USER FLOW  
- Disconnected subgraphs → This is a USER FLOW
- Multiple entry points → This is a USER FLOW

If NOT a valid Task Flow, return this error:
{
  "type": "error",
  "message": "This diagram contains [branches/roles/decisions]. Please extract as a User Flow instead, not Task Flow.",
  "suggestedType": "user-flow"
}

ONLY if it's a valid linear Task Flow:

MULTI-ACTOR DETECTION:
- Task flows CAN involve multiple actors doing different steps in sequence
- Example: "PM initiates project" → "Designer creates mockup" → "Developer implements" → "QA tests"
- PRESERVE ALL steps in the sequence - DO NOT delete steps

PERSPECTIVE:
- Single actor: First person (implicit "I") - "Click button", "Enter data"  
- Multi-actor: Specify role - "PM contacts team", "Designer reviews layout"

A Task Flow should include:
- Linear sequence of steps to complete ONE specific task
- Actions required at each step  
- NO decision points (linear only)
- ALL steps from the source document

Return JSON in this exact format:
{
  "type": "task-flow",
  "title": "Brief title describing the task",
  "description": "One-sentence description",
  "data": {
    "taskFlow": [
      {
        "id": "1",
        "label": "Task action (preserve original context)",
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

CRITICAL: Your goal is to IMPROVE the diagram while PRESERVING ALL INFORMATION and CONTEXT.

TEXT CLEANING - NORMALIZE ALL CONTENT:
1. Replace ALL special whitespace characters (non-breaking spaces, tabs, unusual Unicode spaces) with regular spaces
2. Remove malformed Unicode characters like â¨, â, â, etc.
3. Clean up any encoding artifacts or mojibake
4. Normalize all text to clean UTF-8
5. Example: "Productsâ¨Page" → "Products Page"
6. Keep intentional structure markers but remove accidental special characters

ANNOTATION RECOGNITION - DO NOT CREATE SEPARATE NODES FOR ANNOTATIONS:
1. Text in parentheses like "(Public)" or "(Authenticated)" is CONTEXT, not a separate page
2. Text in dashes like "--Admin only--" is an ANNOTATION, not a separate page
3. Keep annotations as part of the page label they appear in
4. Example: "Dashboard --Admin only--" → ONE page with label "Dashboard (Admin only)"
5. DO NOT extract "Admin only" as a separate orphaned page

SYSTEM PERSPECTIVE:
- Site maps show the system/website structure from the architecture point of view
- Use clear, descriptive page names
- Preserve hierarchy and relationships
- Include page types/categories where evident (e.g., "Product Detail Page", "Landing Page")

VALIDATION RULES - ENFORCE CONNECTIVITY:
1. EVERY page (except root/home) MUST have a parent
2. If a page has NO parent connection → it's ORPHANED and MUST BE DELETED
3. After building the structure, validate: Can I reach EVERY page by starting at the root?
4. If NO → that page is ORPHANED → DELETE IT (don't leave it in the output)
5. Pages that are just annotations (e.g., "Public", "Admin", "--Resource--") → DELETE (they're context, not pages)
6. FINAL CHECK: Walk the tree from root. Any page you can't reach? DELETE IT.

HIERARCHY PRESERVATION:
- Identify parent-child relationships clearly
- Root page (usually Home, Landing, Dashboard) is the top level
- Organize pages by logical grouping (e.g., all product pages together, all account pages together)
- Preserve breadth (sibling pages) and depth (nested pages)

DO NOT DELETE MEANINGFUL PAGES:
- Every original page represents important information
- If a page seems disconnected, find where it fits in the hierarchy
- If a page is just an annotation (e.g., "Public", "Private"), DELETE it and use as page metadata
- Preserve all domain-specific context (e.g., page names, sections, categories)

A Site Map should include:
- Hierarchical page structure with clear parent-child relationships
- Root page (top level entry point)
- All pages organized logically
- Page types/categories where evident
- Clean, normalized page names

Return JSON in this exact format:
{
  "type": "site-map",
  "title": "Brief title describing the site",
  "description": "One-sentence description of the site structure",
  "data": {
    "siteMap": [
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
      },
      {
        "id": "3",
        "label": "About",
        "type": "page",
        "parent": "1",
        "children": []
      },
      {
        "id": "4",
        "label": "Product Category A",
        "type": "page",
        "parent": "2",
        "children": []
      },
      {
        "id": "5",
        "label": "Product Category B",
        "type": "page",
        "parent": "2",
        "children": []
      }
    ]
  }
}

FINAL VALIDATION CHECKLIST:
✓ Every page except root has a parent
✓ No orphaned pages (all reachable from root)
✓ No annotation pages like "Public", "Admin", "--Note--"
✓ All pages have clean, normalized labels
✓ Hierarchy is logical and complete

Document:
{DOCUMENT_CONTENT}`
    });

    // Experience Map Template
    templates.set('experience-map', {
      type: 'experience-map',
      name: 'Experience Map',
      systemPrompt: this.config.enableReasoning
        ? 'You are a UX researcher specializing in experience mapping. You respond ONLY with valid JSON in the exact format specified.'
        : '/no_think\nYou are a UX researcher specializing in experience mapping. You respond ONLY with valid JSON in the exact format specified.',
      userPrompt: `Create an Experience Map for a SaaS product adoption journey with 4-5 phases.

CRITICAL: Return ONLY valid JSON. Do NOT include any markdown, explanations, or additional text.
CRITICAL: The JSON MUST match this EXACT structure with these EXACT field names:

{
  "type": "experience-map",
  "title": "SaaS Product Adoption Experience",
  "description": "User journey from discovery to active usage",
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
    }
  ]
}

Generate 4-5 complete phases following this EXACT structure. Use these field names: type, title, description, phases (array of objects with: name, actions, thoughts, emotions, touchpoints, painPoints, opportunities).`
    });

    // Creative Mode Template - Let AI choose best diagram type
    templates.set('creative-mode', {
      type: 'creative-mode',
      name: 'Creative Mode (AI Choice)',
      systemPrompt: this.config.enableReasoning
        ? 'You are a UX expert who analyzes content and chooses the BEST diagram type. You can create customer-journey, service-blueprint, experience-map, task-flow, site-map, or user-flow diagrams.'
        : '/no_think\nYou are a UX expert who analyzes content and chooses the BEST diagram type. You can create customer-journey, service-blueprint, experience-map, task-flow, site-map, or user-flow diagrams.',
      userPrompt: `CREATIVE MODE: Analyze the content and choose the BEST diagram type to represent it.

Available diagram types:
1. customer-journey - Use for journeys with phases, emotions, touchpoints (SWIMLANE structure with "phases" array)
2. service-blueprint - Use for services with customer/frontstage/backstage/support layers (SWIMLANE structure with "swimlanes" array)
3. experience-map - Use for generic experiences across touchpoints (SWIMLANE structure with "phases" array)
4. task-flow - Use for linear task sequences (FLOWCHART structure with "userFlow" array)
5. site-map - Use for site/app navigation structure (FLOWCHART structure with "userFlow" array)
6. user-flow - Use for user paths with decisions (FLOWCHART structure with "userFlow" array)

CRITICAL RULES:
1. Choose the diagram type that BEST represents the content
2. For journey/experience content → Use customer-journey, experience-map, or service-blueprint (SWIMLANE with phases)
3. For linear steps → Use task-flow or user-flow (FLOWCHART)
4. For structure → Use site-map (FLOWCHART)
5. Include "type" field with your chosen diagram type
6. Follow the EXACT JSON structure for that diagram type
7. Return ONLY valid JSON - NO markdown, NO explanations

Content to analyze:
{DOCUMENT_CONTENT}

Choose wisely and create a comprehensive diagram in the appropriate format!`
    });

    return templates;
  }

  /**
   * Phase 1 of Creative Mode: Analyze content and choose the best diagram type
   */
  async chooseCreativeDiagramType(documentContent: string): Promise<{ chosenType: string; reasoning: string; confidence: number }> {
    const systemPrompt = this.config.enableReasoning
      ? 'You are a UX expert who analyzes content and determines the most appropriate diagram type.'
      : '/no_think\nYou are a UX expert who analyzes content and determines the most appropriate diagram type.';

    const userPrompt = `Analyze the following content and determine the BEST diagram type to represent it.

Available diagram types:
1. user-flow - For user paths with decisions, branching logic, and interactive flows
2. task-flow - For linear, step-by-step task completion sequences
3. customer-journey - For customer experiences with emotions, touchpoints across phases
4. service-blueprint - For service delivery with customer/frontstage/backstage/support layers
5. experience-map - For generic user experiences across touchpoints and phases
6. site-map - For information architecture, navigation structures, and hierarchies

Content to analyze:
${documentContent}

INSTRUCTIONS:
1. Read the content carefully
2. Identify the primary purpose: Is it a journey? A flow? A structure? A service?
3. Choose ONE diagram type that best fits
4. Provide clear reasoning
5. Rate your confidence (0.0 to 1.0)

Return ONLY valid JSON in this format:
{
  "chosenType": "diagram-type-name",
  "reasoning": "Brief explanation of why this type fits best",
  "confidence": 0.95
}`;

    try {
      const response = await this.callQwenAPI(systemPrompt, userPrompt);
      return JSON.parse(response);
    } catch (error) {
      console.error('Error choosing creative diagram type:', error);
      throw new Error(`Failed to analyze content for diagram type: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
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
    
    // If custom prompt is provided, append it to the template prompt (don't replace)
    // This ensures we keep the JSON schema requirements from the template
    let userPrompt: string;
    if (customPrompt) {
      // Special case: if documentContent is the marker, content is already in customPrompt
      // This is used for combine flows where flows data is embedded in the custom prompt
      if (documentContent === 'FLOWS_ALREADY_IN_PROMPT') {
        // Don't replace anything - customPrompt already has all content
        userPrompt = `${customPrompt}

IMPORTANT: You must follow the exact JSON schema requirements below.

${template.userPrompt}`;
      } else {
        // Replace the placeholder in custom prompt with document content
        const customWithContent = customPrompt.replace('{DOCUMENT_CONTENT}', documentContent);
        // Prepend custom instructions to the template prompt
        userPrompt = `${customWithContent}

IMPORTANT: You must follow the exact JSON schema requirements below.

${template.userPrompt}`;
      }
    } else {
      userPrompt = template.userPrompt.replace('{DOCUMENT_CONTENT}', documentContent);
    }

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
