/**
 * Main plugin code - runs in FigJam sandbox
 * Handles FigJam API interactions and orchestrates the plugin
 */

import { JSONParser } from './core/JSONParser';
import { DocumentParserService, QwenAIService, ConfigLoaderService, analyticsService } from './services';
import { getStylesForDiagramType, applyNodeStyle, applyConnectorStyle } from './styles/DiagramStyles';

// HTML is inlined at build time
declare function require(path: string): string;
const html = require('../public/ui.html');

// Debug logging helper - sends logs to UI console
function debugLog(message: string, data?: any) {
  console.log(message, data || '');
  figma.ui.postMessage({
    type: 'debug-log',
    message: message,
    data: data ? JSON.stringify(data, null, 2) : undefined
  });
}

// Initialize JSONParser
const parser = new JSONParser();

// Show UI when plugin loads - Responsive window with collapsible debug drawer
figma.showUI(html, { 
  width: 1000,  // Larger default width
  height: 900,  // Taller window for better content viewing
  title: 'JSON Diagram Builder'
});

// Plugin initialization
async function init(): Promise<void> {
  console.log('FigJam JSON Diagram Builder initialized');
  
  // Load built-in templates
  figma.ui.postMessage({
    type: 'plugin-ready',
    version: '1.0.0'
  });
}

// Handle messages from UI
figma.ui.onmessage = async (msg: any) => {
  console.log('Received message:', msg.type);

  try {
    switch (msg.type) {
      case 'get-templates':
        await handleGetTemplates();
        break;

      case 'load-template':
        await handleLoadTemplate(msg.templateId);
        break;

      case 'template-selected':
        await handleTemplateSelected(msg.templateId);
        break;

      case 'parse-json':
        await handleParseJSON(msg.input);
        break;

      case 'generate-diagram':
        await handleGenerateDiagram(msg.input, msg.template, msg.mappings, msg.templateName, msg.layoutDirection);
        break;

      case 'export-diagram':
        await handleExportDiagram(msg.format, msg.options);
        break;

      case 'get-export-preview':
        await handleGetExportPreview(msg.format);
        break;

      case 'save-template':
        await handleSaveTemplate(msg.template);
        break;

      case 'ai-parse-file':
        await handleAIParseFile(msg.fileName, msg.fileData);
        break;

      case 'ai-get-prompt':
        await handleAIGetPrompt(msg.diagramType);
        break;

      case 'ai-extract-diagram':
        await handleAIExtractDiagram(msg.content, msg.diagramType, msg.customPrompt, msg.diagramId, msg.layoutDirection);
        break;

      case 'creative-mode-analyze':
        await handleCreativeModeAnalyze(msg.content);
        break;

      case 'analyze-with-template':
        console.log('⚡ TEMPLATE: Received analyze-with-template request', {
          templateId: msg.templateId,
          promptLength: msg.customPrompt?.length,
          layoutDirection: msg.layoutDirection,
          context: msg.context
        });
        // Use the template prompt as the custom prompt for AI extraction
        await handleAIExtractDiagram(
          msg.context || `Generate a ${msg.templateId} diagram`,
          msg.templateId,
          msg.customPrompt,
          `template-${msg.templateId}-${Date.now()}`,
          msg.layoutDirection
        );
        break;

      case 'combine-and-convert-flows':
        await handleCombineAndConvertFlows(msg.flows, msg.targetType, msg.customPrompt);
        break;

      case 'track-analytics':
        await handleTrackAnalytics(msg.sessionId, msg.eventName, msg.eventCategory, msg.properties);
        break;

      case 'resize-window':
        figma.ui.resize(msg.width, msg.height);
        break;

      case 'cancel':
        figma.closePlugin();
        break;

      default:
        console.warn('Unknown message type:', msg.type);
    }
  } catch (error: any) {
    figma.ui.postMessage({
      type: 'error',
      message: error.message || 'An unexpected error occurred',
      stack: error.stack
    });
  }
};

// ============================================================================
// Handler Functions
// ============================================================================

/**
 * Get available templates
 */
async function handleGetTemplates(): Promise<void> {
  // UX-specific diagram templates based on NN/g standards
  const templates = [
    { id: 'service-blueprint', name: 'Service Blueprint', icon: '🔷', description: 'Customer actions, frontstage, backstage, processes' },
    { id: 'customer-journey', name: 'Customer Journey Map', icon: '🗺️', description: 'Phases, actions, thoughts, emotions timeline' },
    { id: 'experience-map', name: 'Experience Map', icon: '✨', description: 'Generic user experience across touchpoints' },
    { id: 'user-flow', name: 'User Flow Diagram', icon: '👤', description: 'User paths through product features' },
    { id: 'task-flow', name: 'Task Flow', icon: '✅', description: 'Step-by-step task completion' },
    { id: 'site-map', name: 'Site Map / IA', icon: '🏗️', description: 'Information architecture hierarchy' }
  ];
  
  figma.ui.postMessage({
    type: 'templates-loaded',
    templates
  });
}

/**
 * Load a template and send its JSON to the UI
 */
async function handleLoadTemplate(templateId: string): Promise<void> {
  console.log('Loading template:', templateId);
  
  // Template JSON data based on NN/g UX mapping standards
  const templateData: { [key: string]: any } = {
    
    // SERVICE BLUEPRINT - NN/g standard with swim lanes
    // Horizontal sections: Touchpoints → Customer → Frontstage → Backstage → Processes
    // Vertical columns: Phases (aligned across all sections)
    'service-blueprint': {
      flow: [
        // Phase 0: Awareness
        { id: 'touch_0', label: '[Touchpoints] Social Media Ad', type: 'process', phase: 0, next: 'cust_0' },
        { id: 'cust_0', label: '[Customer] See Advertisement', type: 'start', phase: 0, next: 'front_0' },
        { id: 'front_0', label: '[Frontstage] Display Targeted Ad', type: 'process', phase: 0, next: 'back_0' },
        { id: 'back_0', label: '[Backstage] Audience Targeting', type: 'process', phase: 0, next: 'proc_0' },
        { id: 'proc_0', label: '[Process] Marketing Platform', type: 'process', phase: 0, next: 'cust_1' },
        
        // Phase 1: Browse
        { id: 'touch_1', label: '[Touchpoints] Website', type: 'process', phase: 1, next: null },
        { id: 'cust_1', label: '[Customer] Browse Products', type: 'process', phase: 1, next: 'front_1' },
        { id: 'front_1', label: '[Frontstage] Live Chat Available', type: 'process', phase: 1, next: 'back_1' },
        { id: 'back_1', label: '[Backstage] Track User Activity', type: 'process', phase: 1, next: 'proc_1' },
        { id: 'proc_1', label: '[Process] Analytics System', type: 'process', phase: 1, next: 'cust_2' },
        
        // Phase 2: Select
        { id: 'touch_2', label: '[Touchpoints] Product Page', type: 'process', phase: 2, next: null },
        { id: 'cust_2', label: '[Customer] Select Product', type: 'process', phase: 2, next: 'front_2' },
        { id: 'front_2', label: '[Frontstage] Show Recommendations', type: 'process', phase: 2, next: 'back_2' },
        { id: 'back_2', label: '[Backstage] Check Stock', type: 'process', phase: 2, next: 'proc_2' },
        { id: 'proc_2', label: '[Process] Inventory Database', type: 'process', phase: 2, next: 'cust_3' },
        
        // Phase 3: Purchase (Checkout + Confirmation)
        { id: 'touch_3a', label: '[Touchpoints] Checkout Page', type: 'process', phase: 3, next: null },
        { id: 'touch_3b', label: '[Touchpoints] Confirmation Email', type: 'process', phase: 3, next: null },
        { id: 'cust_3', label: '[Customer] Complete Checkout', type: 'process', phase: 3, next: 'front_3' },
        { id: 'front_3', label: '[Frontstage] Order Confirmation', type: 'process', phase: 3, next: 'back_3' },
        { id: 'back_3', label: '[Backstage] Process Payment', type: 'process', phase: 3, next: 'proc_3' },
        { id: 'proc_3', label: '[Process] Payment Gateway', type: 'process', phase: 3, next: 'back_4' },
        
        // Phase 4: Fulfillment
        { id: 'touch_4', label: '[Touchpoints] Shipping Notification', type: 'process', phase: 4, next: null },
        { id: 'back_4', label: '[Backstage] Pack Order', type: 'process', phase: 4, next: 'proc_4' },
        { id: 'proc_4', label: '[Process] Warehouse System', type: 'process', phase: 4, next: 'back_5' },
        { id: 'back_5', label: '[Backstage] Ship Package', type: 'process', phase: 4, next: 'front_4' },
        { id: 'front_4', label: '[Frontstage] Send Tracking Info', type: 'process', phase: 4, next: 'cust_4' },
        { id: 'cust_4', label: '[Customer] Track Shipment', type: 'process', phase: 4, next: 'cust_5' },
        
        // Phase 5: Delivery
        { id: 'touch_5', label: '[Touchpoints] Package', type: 'process', phase: 5, next: null },
        { id: 'cust_5', label: '[Customer] Receive Package', type: 'end', phase: 5, next: null },
        { id: 'proc_5', label: '[Process] Logistics Tracking', type: 'process', phase: 5, next: null }
      ]
    },
    
    // CUSTOMER JOURNEY MAP - NN/g standard with phases, actions, thoughts, emotions
    // CUSTOMER JOURNEY MAP - NN/g standard timeline format
    // Horizontal sections: Phases → Actions → Thoughts → Emotions → Touchpoints
    // No connectors - this is a timeline visualization, not a flow
    'customer-journey': {
      flow: [
        // Phase 0: Awareness
        { id: 'phase_0', label: '[Phases] Awareness', type: 'process', phase: 0, next: null },
        { id: 'action_0', label: '[Actions] See social media ad for new fitness app', type: 'process', phase: 0, next: null },
        { id: 'thought_0', label: '[Thoughts] "I\'ve been wanting to get healthier..."', type: 'process', phase: 0, next: null },
        { id: 'emotion_0a', label: '[Emotions] 😊 Curious', type: 'process', phase: 0, next: null },
        { id: 'touchpoint_0', label: '[Touchpoints] Instagram Ad', type: 'process', phase: 0, next: null },
        
        // Phase 1: Consideration
        { id: 'phase_1', label: '[Phases] Consideration', type: 'process', phase: 1, next: null },
        { id: 'action_1', label: '[Actions] Browse app features on website', type: 'process', phase: 1, next: null },
        { id: 'thought_1', label: '[Thoughts] "Does this have what I need? Is it worth the price?"', type: 'process', phase: 1, next: null },
        { id: 'emotion_1a', label: '[Emotions] 🤔 Uncertain', type: 'process', phase: 1, next: null },
        { id: 'emotion_1b', label: '[Emotions] 😟 Skeptical', type: 'process', phase: 1, next: null },
        { id: 'touchpoint_1a', label: '[Touchpoints] Website', type: 'process', phase: 1, next: null },
        { id: 'touchpoint_1b', label: '[Touchpoints] Review Sites', type: 'process', phase: 1, next: null },
        
        // Phase 2: Sign-up
        { id: 'phase_2', label: '[Phases] Sign-up', type: 'process', phase: 2, next: null },
        { id: 'action_2', label: '[Actions] Create account and download app', type: 'process', phase: 2, next: null },
        { id: 'thought_2', label: '[Thoughts] "Let\'s give this a try. I can always cancel."', type: 'process', phase: 2, next: null },
        { id: 'emotion_2a', label: '[Emotions] 😅 Hopeful', type: 'process', phase: 2, next: null },
        { id: 'emotion_2b', label: '[Emotions] 😬 Anxious', type: 'process', phase: 2, next: null },
        { id: 'touchpoint_2a', label: '[Touchpoints] App Store', type: 'process', phase: 2, next: null },
        { id: 'touchpoint_2b', label: '[Touchpoints] Email Confirmation', type: 'process', phase: 2, next: null },
        
        // Phase 3: Onboarding
        { id: 'phase_3', label: '[Phases] Onboarding', type: 'process', phase: 3, next: null },
        { id: 'action_3', label: '[Actions] Complete fitness profile and goals setup', type: 'process', phase: 3, next: null },
        { id: 'thought_3', label: '[Thoughts] "This is taking longer than expected..."', type: 'process', phase: 3, next: null },
        { id: 'emotion_3a', label: '[Emotions] 😐 Impatient', type: 'process', phase: 3, next: null },
        { id: 'touchpoint_3', label: '[Touchpoints] Mobile App', type: 'process', phase: 3, next: null },
        
        // Phase 4: First Use
        { id: 'phase_4', label: '[Phases] First Use', type: 'process', phase: 4, next: null },
        { id: 'action_4', label: '[Actions] Complete first workout session', type: 'process', phase: 4, next: null },
        { id: 'thought_4', label: '[Thoughts] "This is pretty good! I can do this!"', type: 'process', phase: 4, next: null },
        { id: 'emotion_4a', label: '[Emotions] 😃 Excited', type: 'process', phase: 4, next: null },
        { id: 'emotion_4b', label: '[Emotions] 💪 Motivated', type: 'process', phase: 4, next: null },
        { id: 'touchpoint_4a', label: '[Touchpoints] Mobile App', type: 'process', phase: 4, next: null },
        { id: 'touchpoint_4b', label: '[Touchpoints] Push Notification', type: 'process', phase: 4, next: null },
        
        // Phase 5: Regular Use
        { id: 'phase_5', label: '[Phases] Regular Use', type: 'process', phase: 5, next: null },
        { id: 'action_5', label: '[Actions] Use app 3-4 times per week, track progress', type: 'process', phase: 5, next: null },
        { id: 'thought_5', label: '[Thoughts] "I\'m seeing real progress! This is part of my routine now."', type: 'process', phase: 5, next: null },
        { id: 'emotion_5a', label: '[Emotions] 😍 Delighted', type: 'process', phase: 5, next: null },
        { id: 'emotion_5b', label: '[Emotions] 🎯 Confident', type: 'process', phase: 5, next: null },
        { id: 'touchpoint_5a', label: '[Touchpoints] Mobile App', type: 'process', phase: 5, next: null },
        { id: 'touchpoint_5b', label: '[Touchpoints] Weekly Email Reports', type: 'process', phase: 5, next: null },
        
        // Phase 6: Advocacy
        { id: 'phase_6', label: '[Phases] Advocacy', type: 'process', phase: 6, next: null },
        { id: 'action_6', label: '[Actions] Recommend app to friends, post success story', type: 'process', phase: 6, next: null },
        { id: 'thought_6', label: '[Thoughts] "Everyone should try this app!"', type: 'process', phase: 6, next: null },
        { id: 'emotion_6a', label: '[Emotions] 🌟 Proud', type: 'process', phase: 6, next: null },
        { id: 'touchpoint_6a', label: '[Touchpoints] Social Media', type: 'process', phase: 6, next: null },
        { id: 'touchpoint_6b', label: '[Touchpoints] Referral Program', type: 'process', phase: 6, next: null }
      ]
    },
    
    // EXPERIENCE MAP - Generic human experience (product-agnostic, broader than journey map)
    // Shows universal human behavior patterns without specific products/brands
    // Horizontal sections: Phases → Actions → Thoughts → Emotions → Channels
    // No connectors - this is a timeline visualization
    'experience-map': {
      flow: [
        // Phase 0: Awareness
        { id: 'phase_0', label: '[Phases] Awareness', type: 'process', phase: 0, next: null },
        { id: 'action_0', label: '[Actions] Notice a problem in daily routine', type: 'process', phase: 0, next: null },
        { id: 'thought_0', label: '[Thoughts] "Something needs to change..."', type: 'process', phase: 0, next: null },
        { id: 'emotion_0a', label: '[Emotions] 😟 Frustrated', type: 'process', phase: 0, next: null },
        { id: 'channel_0', label: '[Channels] Daily Life', type: 'process', phase: 0, next: null },
        
        // Phase 1: Research
        { id: 'phase_1', label: '[Phases] Research', type: 'process', phase: 1, next: null },
        { id: 'action_1', label: '[Actions] Search online, ask friends for recommendations', type: 'process', phase: 1, next: null },
        { id: 'thought_1', label: '[Thoughts] "There are so many options. How do I choose?"', type: 'process', phase: 1, next: null },
        { id: 'emotion_1a', label: '[Emotions] 🤔 Overwhelmed', type: 'process', phase: 1, next: null },
        { id: 'emotion_1b', label: '[Emotions] 😐 Confused', type: 'process', phase: 1, next: null },
        { id: 'channel_1a', label: '[Channels] Search Engines', type: 'process', phase: 1, next: null },
        { id: 'channel_1b', label: '[Channels] Social Media', type: 'process', phase: 1, next: null },
        { id: 'channel_1c', label: '[Channels] Word of Mouth', type: 'process', phase: 1, next: null },
        
        // Phase 2: Compare
        { id: 'phase_2', label: '[Phases] Compare', type: 'process', phase: 2, next: null },
        { id: 'action_2', label: '[Actions] Evaluate different approaches, read reviews', type: 'process', phase: 2, next: null },
        { id: 'thought_2', label: '[Thoughts] "Which one is right for my situation?"', type: 'process', phase: 2, next: null },
        { id: 'emotion_2a', label: '[Emotions] 🤷 Uncertain', type: 'process', phase: 2, next: null },
        { id: 'channel_2a', label: '[Channels] Review Sites', type: 'process', phase: 2, next: null },
        { id: 'channel_2b', label: '[Channels] Comparison Sites', type: 'process', phase: 2, next: null },
        
        // Phase 3: Decide
        { id: 'phase_3', label: '[Phases] Decide', type: 'process', phase: 3, next: null },
        { id: 'action_3', label: '[Actions] Make a choice, commit to an approach', type: 'process', phase: 3, next: null },
        { id: 'thought_3', label: '[Thoughts] "I think this is the best option. Let\'s try it."', type: 'process', phase: 3, next: null },
        { id: 'emotion_3a', label: '[Emotions] 😅 Hopeful', type: 'process', phase: 3, next: null },
        { id: 'emotion_3b', label: '[Emotions] 😬 Nervous', type: 'process', phase: 3, next: null },
        { id: 'channel_3', label: '[Channels] Various (depends on choice)', type: 'process', phase: 3, next: null },
        
        // Phase 4: Experience
        { id: 'phase_4', label: '[Phases] Experience', type: 'process', phase: 4, next: null },
        { id: 'action_4', label: '[Actions] Try the solution, integrate into routine', type: 'process', phase: 4, next: null },
        { id: 'thought_4', label: '[Thoughts] "This is working pretty well so far..."', type: 'process', phase: 4, next: null },
        { id: 'emotion_4a', label: '[Emotions] 😊 Pleased', type: 'process', phase: 4, next: null },
        { id: 'channel_4', label: '[Channels] Direct Experience', type: 'process', phase: 4, next: null },
        
        // Phase 5: Evaluate
        { id: 'phase_5', label: '[Phases] Evaluate', type: 'process', phase: 5, next: null },
        { id: 'action_5', label: '[Actions] Assess if the solution meets needs', type: 'process', phase: 5, next: null },
        { id: 'thought_5', label: '[Thoughts] "Did this solve my problem?"', type: 'process', phase: 5, next: null },
        { id: 'emotion_5a', label: '[Emotions] 😃 Satisfied', type: 'process', phase: 5, next: null },
        { id: 'emotion_5b', label: '[Emotions] 😞 Disappointed', type: 'process', phase: 5, next: null },
        { id: 'channel_5', label: '[Channels] Self Reflection', type: 'process', phase: 5, next: null },
        
        // Phase 6: Share/Repeat
        { id: 'phase_6', label: '[Phases] Share/Repeat', type: 'process', phase: 6, next: null },
        { id: 'action_6', label: '[Actions] Tell others about experience or try different approach', type: 'process', phase: 6, next: null },
        { id: 'thought_6', label: '[Thoughts] "Others should know about this!"', type: 'process', phase: 6, next: null },
        { id: 'emotion_6a', label: '[Emotions] 🌟 Enthusiastic', type: 'process', phase: 6, next: null },
        { id: 'emotion_6b', label: '[Emotions] 🔄 Ready to try again', type: 'process', phase: 6, next: null },
        { id: 'channel_6a', label: '[Channels] Word of Mouth', type: 'process', phase: 6, next: null },
        { id: 'channel_6b', label: '[Channels] Online Reviews', type: 'process', phase: 6, next: null }
      ]
    },
    
    // USER FLOW - Product-specific user paths
    'user-flow': {
      flow: [
        { id: 'entry', label: 'Entry Point', type: 'start', next: 'auth_check' },
        { id: 'auth_check', label: 'Check Auth', type: 'decision', next: { 'Logged In': 'dashboard', 'Guest': 'landing' } },
        { id: 'landing', label: 'Landing Page', type: 'process', next: 'signup_decision' },
        { id: 'signup_decision', label: 'Sign Up?', type: 'decision', next: { 'Yes': 'signup', 'No': 'browse' } },
        { id: 'signup', label: 'Create Account', type: 'process', next: 'dashboard' },
        { id: 'browse', label: 'Browse as Guest', type: 'process', next: 'view_item' },
        { id: 'view_item', label: 'View Item', type: 'process', next: 'add_cart_decision' },
        { id: 'add_cart_decision', label: 'Add to Cart?', type: 'decision', next: { 'Yes': 'cart', 'No': 'browse' } },
        { id: 'cart', label: 'Shopping Cart', type: 'process', next: 'checkout_decision' },
        { id: 'checkout_decision', label: 'Checkout?', type: 'decision', next: { 'Yes': 'checkout', 'No': 'browse' } },
        { id: 'checkout', label: 'Checkout Flow', type: 'process', next: 'complete' },
        { id: 'dashboard', label: 'User Dashboard', type: 'process', next: ['profile', 'orders', 'browse'] },
        { id: 'profile', label: 'Profile', type: 'process', next: 'dashboard' },
        { id: 'orders', label: 'My Orders', type: 'process', next: 'dashboard' },
        { id: 'complete', label: 'Order Complete', type: 'end', next: null }
      ]
    },
    
    // TASK FLOW - Linear task completion
    'task-flow': {
      flow: [
        { id: 'task_start', label: 'Initiate Task', type: 'start', next: 'step1' },
        { id: 'step1', label: 'Step 1: Collect Data', type: 'process', next: 'validate1' },
        { id: 'validate1', label: 'Validate Data', type: 'decision', next: { 'Valid': 'step2', 'Invalid': 'error1' } },
        { id: 'error1', label: 'Error: Fix Input', type: 'process', next: 'step1' },
        { id: 'step2', label: 'Step 2: Process', type: 'process', next: 'step3' },
        { id: 'step3', label: 'Step 3: Review', type: 'process', next: 'confirm' },
        { id: 'confirm', label: 'User Confirms', type: 'decision', next: { 'Confirm': 'submit', 'Edit': 'step1', 'Cancel': 'cancel' } },
        { id: 'submit', label: 'Submit Task', type: 'process', next: 'success' },
        { id: 'success', label: 'Task Complete ✓', type: 'end', next: null },
        { id: 'cancel', label: 'Task Cancelled', type: 'end', next: null }
      ]
    },
    
    // SITE MAP / INFORMATION ARCHITECTURE
    'site-map': {
      flow: [
        // Level 1: Homepage
        { id: 'home', label: 'Homepage', type: 'start', next: ['products', 'about', 'resources', 'support'] },
        
        // Level 2: Main sections
        { id: 'products', label: 'Products', type: 'process', next: ['prod_cat1', 'prod_cat2', 'prod_all'] },
        { id: 'about', label: 'About Us', type: 'process', next: ['about_team', 'about_story', 'about_contact'] },
        { id: 'resources', label: 'Resources', type: 'process', next: ['res_blog', 'res_docs', 'res_videos'] },
        { id: 'support', label: 'Support', type: 'process', next: ['sup_faq', 'sup_contact', 'sup_chat'] },
        
        // Level 3: Products subsections
        { id: 'prod_cat1', label: 'Category A', type: 'process', next: 'prod_detail' },
        { id: 'prod_cat2', label: 'Category B', type: 'process', next: 'prod_detail' },
        { id: 'prod_all', label: 'All Products', type: 'process', next: 'prod_detail' },
        { id: 'prod_detail', label: 'Product Detail', type: 'end', next: null },
        
        // Level 3: About subsections
        { id: 'about_team', label: 'Team', type: 'end', next: null },
        { id: 'about_story', label: 'Our Story', type: 'end', next: null },
        { id: 'about_contact', label: 'Contact', type: 'end', next: null },
        
        // Level 3: Resources subsections
        { id: 'res_blog', label: 'Blog', type: 'process', next: 'res_article' },
        { id: 'res_article', label: 'Article', type: 'end', next: null },
        { id: 'res_docs', label: 'Documentation', type: 'end', next: null },
        { id: 'res_videos', label: 'Video Library', type: 'end', next: null },
        
        // Level 3: Support subsections
        { id: 'sup_faq', label: 'FAQ', type: 'end', next: null },
        { id: 'sup_contact', label: 'Contact Form', type: 'end', next: null },
        { id: 'sup_chat', label: 'Live Chat', type: 'end', next: null }
      ]
    }
  };
  
  const data = templateData[templateId];
  
  // Get template name for title
  const templateNames: { [key: string]: string } = {
    'service-blueprint': 'Service Blueprint',
    'customer-journey': 'Customer Journey Map',
    'experience-map': 'Experience Map',
    'user-flow': 'User Flow Diagram',
    'task-flow': 'Task Flow',
    'site-map': 'Site Map / Information Architecture'
  };
  
  if (data) {
    figma.ui.postMessage({
      type: 'template-loaded',
      templateId,
      templateName: templateNames[templateId] || templateId,
      data
    });
  } else {
    figma.ui.postMessage({
      type: 'error',
      message: `Template '${templateId}' not found`
    });
  }
}

async function handleTemplateSelected(templateId: string): Promise<void> {
  // TODO: Fetch template details
  console.log('Template selected:', templateId);
  
  figma.ui.postMessage({
    type: 'template-loaded',
    templateId
  });
}

/**
 * Parse JSON and send structure back to UI
 */
async function handleParseJSON(jsonContent: string): Promise<void> {
  try {
    // Use JSONParser to parse
    const parsed = parser.parse(jsonContent);
    
    figma.ui.postMessage({
      type: 'json-parsed',
      success: true,
      data: parsed,
      message: 'JSON parsed successfully!'
    });
    
  } catch (error: any) {
    figma.ui.postMessage({
      type: 'json-parsed',
      success: false,
      error: error.message
    });
  }
}

/**
 * Generate FigJam diagram from JSON data
 */
/**
 * Generate FigJam diagram from JSON data
 */
async function handleGenerateDiagram(
  input: any,
  template: any,
  mappings: any,
  templateName?: string,
  layoutDirection?: string
): Promise<void> {
  try {
    console.log('handleGenerateDiagram called with input:', input);
    console.log('input type:', typeof input);
    console.log('templateName:', templateName);
    console.log('layoutDirection:', layoutDirection || 'default');
    
    figma.ui.postMessage({
      type: 'progress-update',
      message: 'Creating diagram...',
      progress: 25
    });
    
    // The input is already parsed JSON object from the UI
    const jsonData = input;
    console.log('Final jsonData:', jsonData);
    console.log('jsonData keys:', jsonData ? Object.keys(jsonData) : 'null/undefined');
    
    figma.ui.postMessage({
      type: 'progress-update',
      message: 'Building nodes...',
      progress: 50
    });
    
    // Create diagram from the data
    await createSimpleDiagram(jsonData, templateName, layoutDirection);
    
    figma.ui.postMessage({
      type: 'progress-update',
      message: 'Complete!',
      progress: 100
    });
    
    figma.ui.postMessage({
      type: 'diagram-generated',
      success: true,
      message: 'Diagram created successfully!'
    });
    
  } catch (error: any) {
    figma.ui.postMessage({
      type: 'error',
      message: `Failed to generate diagram: ${error.message}`
    });
  }
}

/**
 * Create a flowchart diagram from JSON data
 * Understands flowchart-specific structure with id, label, type, next
 * Also detects and renders swim-lane diagrams (Service Blueprint, Journey Map, Experience Map)
 */
async function createSimpleDiagram(data: any, templateName?: string, layoutDirection?: string): Promise<void> {
  const nodes: Map<string, ShapeWithTextNode> = new Map();
  const connectors: ConnectorNode[] = [];
  
  // Load Inter font (default FigJam font)
  await figma.loadFontAsync({ family: "Inter", style: "Medium" });
  
  // Log layout direction
  if (layoutDirection) {
    console.log(`🎨 LAYOUT DIRECTION: ${layoutDirection}`);
  }
  
  // Check for creative mode visual styles
  const customVisualStyle = data.visualStyle || null;
  if (customVisualStyle) {
    console.log('🎨 CREATIVE MODE: Using AI-generated custom visual styles');
    console.log('Custom styles:', JSON.stringify(customVisualStyle, null, 2));
  }
  
  // DEBUG: Log the incoming data structure
  console.log('🔍 DEBUG - Received data:', JSON.stringify(data, null, 2));
  console.log('🔍 DEBUG - data.type:', data.type);
  console.log('🔍 DEBUG - data.data exists:', !!data.data);
  console.log('🔍 DEBUG - data.phases exists:', !!data.phases);
  console.log('🔍 DEBUG - data.data?.phases exists:', !!(data.data && data.data.phases));
  console.log('🔍 DEBUG - data.data?.userFlow exists:', !!(data.data && data.data.userFlow));
  
  // Extract flow data from various possible structures
  let flowData = null;
  let matrixData = null;
  
  // DEBUG: Log the entire data structure to see what AI is returning
  console.log('🚀 🚀 🚀 CODE VERSION: 2024-11-16-17:30 - FIXED NESTED CONVERTER 🚀 🚀 🚀');
  console.log('🔍 DEBUG: data.type =', data.type);
  console.log('🔍 DEBUG: data.swimlanes exists?', !!data.swimlanes);
  console.log('🔍 DEBUG: data.serviceBlueprint exists?', !!data.serviceBlueprint);
  console.log('🔍 DEBUG: data.data exists?', !!data.data);
  
  // FALLBACK: Handle Qwen's stubborn format where it wraps everything in serviceBlueprint
  // THIS MUST RUN BEFORE ANY OTHER DETECTION LOGIC
  if (data.serviceBlueprint && typeof data.serviceBlueprint === 'object') {
    console.log('⚠️ QWEN FALLBACK: Detected serviceBlueprint wrapper, unwrapping...');
    const bp = data.serviceBlueprint;
    
    // Check if Qwen returned swimLanes (either nested objects or arrays)
    if (bp.swimLanes) {
      console.log('⚠️ Converting Qwen swimLanes format to standard swimlanes');
      const swimlanes = [];
      
      // Get phases array - if not provided, generate from array length
      let phases = bp.phases && Array.isArray(bp.phases) ? bp.phases : [];
      
      // If no phases provided, generate them based on swimLane array length
      if (phases.length === 0) {
        const customerActionsData = bp.swimLanes['CUSTOMER ACTIONS'] || bp.swimLanes.CUSTOMER_ACTIONS || bp.swimLanes.customerActions || [];
        const arrayLength = Array.isArray(customerActionsData) ? customerActionsData.length : 0;
        console.log('⚠️ No phases array provided, generating', arrayLength, 'phases from swimLane length');
        for (let i = 0; i < arrayLength; i++) {
          phases.push(`Phase ${i + 1}`);
        }
      }
      
      // Qwen can return swimLanes in two formats:
      // Format 1 (nested objects): { "CUSTOMER ACTIONS": { "Phase1": [...], "Phase2": [...] } }
      // Format 2 (arrays): { "customerActions": [...], "frontStage": [...] }
      // Qwen also uses variations like FRONTSTAGE_VISIBLE, BACKSTAGE_INVISIBLE
      const customerActionsData = bp.swimLanes['CUSTOMER ACTIONS'] || bp.swimLanes.CUSTOMER_ACTIONS || bp.swimLanes.customerActions || [];
      const frontstageData = bp.swimLanes.FRONTSTAGE_VISIBLE || bp.swimLanes.FRONTSTAGE || bp.swimLanes.frontStage || bp.swimLanes.frontstageActions || [];
      const backstageData = bp.swimLanes.BACKSTAGE_INVISIBLE || bp.swimLanes.BACKSTAGE || bp.swimLanes.backStage || bp.swimLanes.backstageActions || [];
      const supportData = bp.swimLanes['SUPPORT PROCESSES'] || bp.swimLanes.SUPPORT_PROCESSES || bp.swimLanes.supportProcesses || [];
      
      // Determine format by checking if first item is an object (nested) or array
      const isNestedFormat = typeof customerActionsData === 'object' && !Array.isArray(customerActionsData);
      console.log('⚠️ Detected format:', isNestedFormat ? 'NESTED OBJECTS' : 'ARRAYS');
      
      if (isNestedFormat) {
        // Format 1: Nested objects - iterate through phases and extract data by phase name
        for (const phase of phases) {
          const swimlane: any = { 
            name: phase,
            customerActions: customerActionsData[phase] || [],
            frontstageActions: frontstageData[phase] || [],
            backstageActions: backstageData[phase] || [],
            supportProcesses: supportData[phase] || []
          };
          swimlanes.push(swimlane);
        }
      } else {
        // Format 2: Arrays - iterate by index
        for (let i = 0; i < phases.length; i++) {
          const swimlane: any = { 
            name: phases[i],
            customerActions: customerActionsData[i] ? (Array.isArray(customerActionsData[i]) ? customerActionsData[i] : [customerActionsData[i]]) : [],
            frontstageActions: frontstageData[i] ? (Array.isArray(frontstageData[i]) ? frontstageData[i] : [frontstageData[i]]) : [],
            backstageActions: backstageData[i] ? (Array.isArray(backstageData[i]) ? backstageData[i] : [backstageData[i]]) : [],
            supportProcesses: supportData[i] ? (Array.isArray(supportData[i]) ? supportData[i] : [supportData[i]]) : []
          };
          swimlanes.push(swimlane);
        }
      }
      
      // Replace data with converted format
      data = {
        type: 'service-blueprint',
        title: bp.service_name || bp.title || 'Service Blueprint',
        description: bp.description || '',
        swimlanes: swimlanes
      };
      console.log('✅ Converted to standard format with', swimlanes.length, 'swimlanes');
      console.log('✅ First swimlane:', JSON.stringify(swimlanes[0], null, 2));
    }
  }
  
  // Handle case where Qwen returns swimLanes at root without type field or serviceBlueprint wrapper
  if (data.swimLanes && typeof data.swimLanes === 'object' && !data.type && !data.serviceBlueprint) {
    console.log('⚠️ Detected swimLanes at root level without type field - converting...');
    // Convert this format to standard service blueprint
    const swimlanes = [];
    const customerActionsData = data.swimLanes['CUSTOMER ACTIONS'] || data.swimLanes.CUSTOMER_ACTIONS || data.swimLanes.customerActions || [];
    const frontstageData = data.swimLanes['FRONTSTAGE (Visible)'] || data.swimLanes.FRONTSTAGE_VISIBLE || data.swimLanes.FRONTSTAGE || data.swimLanes.frontStage || [];
    const backstageData = data.swimLanes['BACKSTAGE (Invisible)'] || data.swimLanes.BACKSTAGE_INVISIBLE || data.swimLanes.BACKSTAGE || data.swimLanes.backStage || [];
    const supportData = data.swimLanes['SUPPORT PROCESSES'] || data.swimLanes.SUPPORT_PROCESSES || data.swimLanes.supportProcesses || [];
    
    const arrayLength = Array.isArray(customerActionsData) ? customerActionsData.length : 0;
    console.log('⚠️ Converting', arrayLength, 'phases from swimLanes arrays');
    
    for (let i = 0; i < arrayLength; i++) {
      const swimlane: any = { 
        name: `Phase ${i + 1}`,
        customerActions: customerActionsData[i] ? (Array.isArray(customerActionsData[i]) ? customerActionsData[i] : [customerActionsData[i]]) : [],
        frontstageActions: frontstageData[i] ? (Array.isArray(frontstageData[i]) ? frontstageData[i] : [frontstageData[i]]) : [],
        backstageActions: backstageData[i] ? (Array.isArray(backstageData[i]) ? backstageData[i] : [backstageData[i]]) : [],
        supportProcesses: supportData[i] ? (Array.isArray(supportData[i]) ? supportData[i] : [supportData[i]]) : []
      };
      swimlanes.push(swimlane);
    }
    
    data = {
      type: 'service-blueprint',
      title: data.title || 'Service Blueprint',
      description: data.description || '',
      swimlanes: swimlanes
    };
    console.log('✅ Converted root-level swimLanes to standard format with', swimlanes.length, 'swimlanes');
  }
  
  // PRIORITY 1: Check for matrix/swimlane formats FIRST based on diagram type
  // Customer Journey and Experience Map both use phases array structure
  // NOTE: AI returns data at ROOT level (data.phases), not nested (data.data.phases)
  if (data.type === 'customer-journey' && data.phases) {
    console.log('✅ Detected as Customer Journey with phases (root level)');
    matrixData = { type: 'customer-journey', data: { phases: data.phases } };
  } else if (data.type === 'experience-map' && data.phases) {
    console.log('✅ Detected as Experience Map with phases (root level)');
    matrixData = { type: 'customer-journey', data: { phases: data.phases } };
  } else if (data.type === 'service-blueprint' && data.swimlanes) {
    console.log('✅ Detected as Service Blueprint with swimlanes (root level)');
    matrixData = { type: 'service-blueprint', data: { swimlanes: data.swimlanes } };
  } else if (data.type === 'service-blueprint' && data.data && data.data.serviceBlueprint) {
    console.log('✅ Detected as Service Blueprint with nested serviceBlueprint structure');
    // Convert serviceBlueprint.stages to swimlanes format
    const stages = data.data.serviceBlueprint.stages || [];
    matrixData = { type: 'service-blueprint', data: { swimlanes: stages } };
  } else if (data.data && data.data.phases) {
    console.log('✅ Detected phases in nested data.data.phases');
    matrixData = { type: 'customer-journey', data: data.data };
  } else if (data.data && data.data.swimlanes) {
    console.log('✅ Detected swimlanes in nested data.data.swimlanes');
    matrixData = { type: 'service-blueprint', data: data.data };
  }
  
  // PRIORITY 2: Only check for flowchart formats if NOT a matrix diagram
  if (!matrixData) {
    // Check for AI-extracted diagram structure with userFlow format (flowcharts)
    if (data.data && data.data.userFlow && Array.isArray(data.data.userFlow)) {
      console.log(`⚠️ Detected as userFlow flowchart with ${data.data.userFlow.length} nodes`);
      console.log('First 3 nodes:', JSON.stringify(data.data.userFlow.slice(0, 3), null, 2));
      flowData = data.data.userFlow;
    }
    
    // Check for taskFlow format (Task Flow diagrams)
    if (data.data && data.data.taskFlow && Array.isArray(data.data.taskFlow)) {
      console.log(`⚠️ Detected as taskFlow flowchart with ${data.data.taskFlow.length} nodes`);
      flowData = data.data.taskFlow;
    }
    
    // Check for site-map nodes format
    if (data.data && data.data.nodes && Array.isArray(data.data.nodes)) {
      console.log(`⚠️ Detected as site-map/IA flowchart with ${data.data.nodes.length} nodes`);
      // Convert site-map nodes to userFlow format for rendering
      flowData = data.data.nodes.map((node: any) => ({
        id: node.id,
        label: node.label,
        type: node.type || 'process',
        next: node.children?.[0] || null
      }));
    }
    
    // Check if this is a flowchart format (has 'flow' array)
    if (data.flow && Array.isArray(data.flow)) {
      console.log(`⚠️ Detected as flow array flowchart with ${data.flow.length} nodes`);
      flowData = data.flow;
    }
  } else {
    console.log('✅ matrixData set, skipping flowchart detection');
  }
  
  // Render based on diagram type
  if (matrixData) {
    await createMatrixDiagram(matrixData, nodes, connectors, templateName);
  } else if (flowData && Array.isArray(flowData)) {
    console.log(`🎯 Rendering flowchart with ${flowData.length} nodes`);
    // Detect if this is a swim-lane diagram by checking for lane markers in labels
    const hasSwimLanes = detectSwimLanes(flowData);
    
    if (hasSwimLanes) {
      await createSwimLaneDiagram(flowData, nodes, connectors, templateName, data.type);
    } else {
      await createFlowchartDiagram(flowData, nodes, connectors, templateName, data.type, layoutDirection);
    }
  } else {
    console.log('⚠️ No valid flowData, falling back to generic diagram');
    // Generic JSON structure - vertical layout
    await createGenericDiagram(data, nodes, connectors, templateName);
  }
  
  // Select all created nodes and zoom to them
  const allNodes: SceneNode[] = [...Array.from(nodes.values()), ...connectors];
  
  if (allNodes.length > 0) {
    figma.currentPage.selection = allNodes;
    figma.viewport.scrollAndZoomIntoView(allNodes);
  }
}

/**
 * Detect if a flow array represents a swim-lane diagram
 * Looks for lane markers like [Customer], [Frontstage], [Actions], [Emotions], etc.
 * IMPORTANT: Only matches if the ENTIRE label starts with the pattern (strict matching)
 */
function detectSwimLanes(flow: any[]): boolean {
  // Strict pattern: Must start with [ and end with ] for the lane name
  // This prevents false positives like "Deployment phases" matching "[Phases]"
  const lanePattern = /^\[(Customer|Frontstage|Backstage|Support|Actions|Thoughts|Emotions|Touchpoints|Opportunities|Pain Points|Touchpoint)\]\s*$/i;
  
  // Check if at least 30% of nodes have lane markers
  const nodesWithLanes = flow.filter(step => 
    step.label && lanePattern.test(step.label.trim())
  ).length;
  
  const hasSwimLanes = nodesWithLanes >= flow.length * 0.3;
  console.log(`🏊 Swim lane detection: ${nodesWithLanes}/${flow.length} nodes with lanes (${hasSwimLanes ? 'YES' : 'NO'})`);
  
  return hasSwimLanes;
}

/**
 * Create a swim-lane diagram (Service Blueprint, Journey Map, Experience Map)
 * Uses FigJam sections as horizontal swim lanes aligned to vertical phase columns
 */
async function createSwimLaneDiagram(
  flow: any[],
  nodes: Map<string, ShapeWithTextNode>,
  connectors: ConnectorNode[],
  templateName?: string,
  diagramType?: string
): Promise<void> {
  console.log('Creating swim-lane diagram with', flow.length, 'nodes');
  
  // Get styles for this diagram type (default to customer-journey for swimlanes)
  const styles = getStylesForDiagramType(diagramType || 'customer-journey');
  console.log(`🎨 Using ${diagramType || 'customer-journey'} styles for swimlane`);
  
  // Constants for layout
  const BASE_PHASE_WIDTH = 280;
  const NODE_WIDTH = 180;
  const NODE_HEIGHT = 70;
  const NODE_SPACING_HORIZONTAL = 20; // Spacing between nodes side-by-side in same phase
  const NODE_SPACING_VERTICAL = 15; // Spacing between nodes stacked in same phase
  const SECTION_HEIGHT = 220;
  const SECTION_SPACING = 10;
  const SEPARATOR_LINE_SPACING = 20;
  const SECTION_PADDING_LEFT = 50;
  const SECTION_PADDING_TOP = 40;
  const PHASE_HEADER_HEIGHT = 60;
  
  // Calculate starting position
  let startX = 100;
  let startY = 100;
  
  const existingNodes = figma.currentPage.children.filter(
    node => node.type === 'SHAPE_WITH_TEXT' || node.type === 'CONNECTOR' || node.type === 'SECTION'
  );
  
  if (existingNodes.length > 0) {
    const maxX = Math.max(...existingNodes.map(node => node.x + node.width));
    startX = maxX + 600;
  }
  
  // Parse flow data to extract sections and phases
  const blueprintData = parseServiceBlueprintData(flow);
  const sections = blueprintData.sections;
  const sectionOrder = blueprintData.sectionOrder;
  const maxPhase = blueprintData.maxPhase;
  
  // Collect all unique phases (including decimals like 3.5)
  const allPhases = new Set<number>();
  for (const [sectionName, sectionData] of sections.entries()) {
    for (const node of sectionData) {
      allPhases.add(node.phase);
    }
  }
  const sortedPhases = Array.from(allPhases).sort((a, b) => a - b);
  
  // Calculate how many nodes are in each phase (within each section, to find max)
  const maxNodesPerPhase = new Map<number, number>();
  for (const phase of sortedPhases) {
    let maxNodesInPhase = 0;
    for (const [sectionName, sectionData] of sections.entries()) {
      const nodesInPhaseInSection = sectionData.filter(n => n.phase === phase).length;
      maxNodesInPhase = Math.max(maxNodesInPhase, nodesInPhaseInSection);
    }
    maxNodesPerPhase.set(phase, maxNodesInPhase);
  }
  
  // Calculate width for each phase based on max nodes in that phase
  const phaseWidths = new Map<number, number>();
  const phaseStartX = new Map<number, number>();
  let currentPhaseX = SECTION_PADDING_LEFT;
  
  for (const phase of sortedPhases) {
    const nodeCount = maxNodesPerPhase.get(phase) || 1;
    const phaseWidth = nodeCount * NODE_WIDTH + (nodeCount - 1) * NODE_SPACING_HORIZONTAL + 100; // +100 for padding
    phaseWidths.set(phase, phaseWidth);
    phaseStartX.set(phase, currentPhaseX);
    currentPhaseX += phaseWidth;
  }
  
  const totalWidth = currentPhaseX + SECTION_PADDING_LEFT;
  
  console.log('Detected sections:', sectionOrder);
  console.log('All phases:', sortedPhases);
  console.log('Max nodes per phase:', Array.from(maxNodesPerPhase.entries()));
  
  // Create PHASE HEADER section at the top
  let currentY = startY;
  const phaseHeaderSection = figma.createSection();
  phaseHeaderSection.name = 'PHASES';
  phaseHeaderSection.x = startX;
  phaseHeaderSection.y = currentY;
  phaseHeaderSection.resizeWithoutConstraints(totalWidth, PHASE_HEADER_HEIGHT);
  phaseHeaderSection.fills = [{ type: 'SOLID', color: { r: 0.97, g: 0.97, b: 0.97 }, opacity: 1.0 }];
  
  // Add phase labels
  for (const phase of sortedPhases) {
    const phaseLabel = figma.createText();
    await figma.loadFontAsync({ family: "Inter", style: "Bold" });
    const phaseX = phaseStartX.get(phase) || 0;
    const phaseW = phaseWidths.get(phase) || BASE_PHASE_WIDTH;
    phaseLabel.x = startX + phaseX + phaseW / 2 - 40;
    phaseLabel.y = currentY + 20;
    phaseLabel.characters = `Phase ${phase}`;
    phaseLabel.fontSize = 16;
    phaseLabel.fills = [{ type: 'SOLID', color: { r: 0.3, g: 0.3, b: 0.3 } }];
  }
  
  currentY += PHASE_HEADER_HEIGHT + SECTION_SPACING;
  
  // Create FigJam sections and nodes
  const figmaSections: SectionNode[] = [];
  figmaSections.push(phaseHeaderSection);
  
  for (let sectionIdx = 0; sectionIdx < sectionOrder.length; sectionIdx++) {
    const sectionName = sectionOrder[sectionIdx];
    const sectionData = sections.get(sectionName);
    if (!sectionData) continue;
    
    // Check if this section needs a separator line before it
    const needsSeparator = ['FRONTSTAGE', 'BACKSTAGE', 'PROCESS'].includes(sectionName.toUpperCase());
    if (needsSeparator) {
      // Draw separator line centered between the previous section and this one
      const separatorY = currentY + SECTION_SPACING / 2;
      const separatorLine = figma.createLine();
      separatorLine.x = startX;
      separatorLine.y = separatorY;
      separatorLine.resize(totalWidth, 0);
      separatorLine.strokes = [{ type: 'SOLID', color: { r: 0.2, g: 0.2, b: 0.2 } }];
      separatorLine.strokeWeight = 2;
      separatorLine.name = getLineOfSeparationName(sectionName);
      
      // Add line label
      const lineLabel = figma.createText();
      await figma.loadFontAsync({ family: "Inter", style: "Medium" });
      lineLabel.x = startX + 10;
      lineLabel.y = separatorY - 18;
      lineLabel.characters = getLineOfSeparationName(sectionName);
      lineLabel.fontSize = 11;
      lineLabel.fills = [{ type: 'SOLID', color: { r: 0.4, g: 0.4, b: 0.4 } }];
    }
    
    currentY += SECTION_SPACING;
    
    // Determine section height - Emotions section is double height
    const isEmotionsSection = sectionName.toUpperCase().includes('EMOTION');
    const sectionHeight = isEmotionsSection ? SECTION_HEIGHT * 2 : SECTION_HEIGHT;
    
    // Create section
    const section = figma.createSection();
    section.name = sectionName;
    section.x = startX;
    section.y = currentY;
    section.resizeWithoutConstraints(totalWidth, sectionHeight);
    
    // Set section color
    const sectionColor = getSectionColor(sectionName);
    section.fills = [{ type: 'SOLID', color: sectionColor, opacity: 0.3 }];
    
    figmaSections.push(section);
    
    // Create nodes within this section
    // Group nodes by phase to handle multiple nodes per phase
    const nodesByPhase = new Map<number, any[]>();
    for (const nodeData of sectionData) {
      if (!nodesByPhase.has(nodeData.phase)) {
        nodesByPhase.set(nodeData.phase, []);
      }
      nodesByPhase.get(nodeData.phase)!.push(nodeData);
    }
    
    // Place nodes - position within section and add as children
    for (const [phase, phaseNodes] of nodesByPhase.entries()) {
      const numNodes = phaseNodes.length;
      const phaseX = phaseStartX.get(phase) || 0;
      const phaseW = phaseWidths.get(phase) || BASE_PHASE_WIDTH;
      
      // Calculate total width needed for nodes side-by-side
      const totalNodesWidth = numNodes * NODE_WIDTH + (numNodes - 1) * NODE_SPACING_HORIZONTAL;
      const startNodeX = phaseX + (phaseW - totalNodesWidth) / 2;
      
      // Place each node horizontally side-by-side in this phase
      for (let i = 0; i < numNodes; i++) {
        const nodeData = phaseNodes[i];
        // Position nodes side-by-side, relative to section
        const nodeX = startNodeX + i * (NODE_WIDTH + NODE_SPACING_HORIZONTAL);
        
        // For Emotions section, position based on sentiment
        let nodeY: number;
        if (isEmotionsSection) {
          const cleanLabel = nodeData.label.replace(/^\[.*?\]\s*/, '');
          const sentiment = getEmotionSentiment(cleanLabel);
          const midY = sectionHeight / 2;
          
          if (sentiment === 'positive') {
            // Positive emotions in upper third
            nodeY = midY * 0.4 - NODE_HEIGHT / 2;
          } else if (sentiment === 'negative') {
            // Negative emotions in lower third
            nodeY = midY * 1.6 - NODE_HEIGHT / 2;
          } else {
            // Neutral emotions on centerline
            nodeY = midY - NODE_HEIGHT / 2;
          }
        } else {
          // Center nodes vertically in normal sections
          nodeY = SECTION_PADDING_TOP + (SECTION_HEIGHT - SECTION_PADDING_TOP * 2 - NODE_HEIGHT) / 2;
        }
        
        // Extract clean label
        const cleanLabel = nodeData.label.replace(/^\[.*?\]\s*/, '');
        
        // Determine shape type
        let shapeType: 'SQUARE' | 'DIAMOND' | 'ROUNDED_RECTANGLE' = 'SQUARE';
        if (nodeData.type === 'decision') shapeType = 'DIAMOND';
        else if (nodeData.type === 'start' || nodeData.type === 'end') shapeType = 'ROUNDED_RECTANGLE';
        else if (isEmotionsSection) shapeType = 'ROUNDED_RECTANGLE'; // Emotions use rounded rectangles
        
        // Create shape with relative positioning
        const shape = figma.createShapeWithText();
        shape.shapeType = shapeType;
        shape.x = nodeX;
        shape.y = nodeY;
        
        // Calculate size based on text content
        const charCount = cleanLabel.length;
        let nodeWidth = NODE_WIDTH;
        let nodeHeight = NODE_HEIGHT;
        
        // For diamonds, maintain 1:1 aspect ratio and size based on content
        if (shapeType === 'DIAMOND') {
          // Estimate required size based on text
          const estimatedWidth = Math.max(150, Math.min(400, charCount * 7 + 60));
          // Use square dimensions for diamond (1:1 ratio)
          nodeWidth = estimatedWidth;
          nodeHeight = estimatedWidth;
        } else if (charCount > 30) {
          // For long text in non-diamonds, allow width expansion
          nodeWidth = Math.min(400, NODE_WIDTH + (charCount - 30) * 3);
        }
        
        shape.resize(nodeWidth, nodeHeight);
        shape.text.characters = cleanLabel;
        
        // Apply appropriate style based on section name and node type
        let nodeStyle;
        const sectionNameUpper = sectionName.toUpperCase();
        
        if (sectionNameUpper.includes('PHASE')) {
          nodeStyle = styles.phase;
        } else if (sectionNameUpper.includes('ACTION')) {
          nodeStyle = styles.action;
        } else if (sectionNameUpper.includes('TOUCHPOINT') || sectionNameUpper.includes('CHANNEL')) {
          nodeStyle = styles.touchpoint;
        } else if (sectionNameUpper.includes('EMOTION')) {
          // Determine emotion sentiment from position or label
          const sentiment = nodeData.label.toLowerCase();
          if (sentiment.includes('happy') || sentiment.includes('excited') || sentiment.includes('satisfied') || sentiment.includes('delighted')) {
            nodeStyle = styles.emotionPositive;
          } else if (sentiment.includes('frustrated') || sentiment.includes('angry') || sentiment.includes('disappointed') || sentiment.includes('confused')) {
            nodeStyle = styles.emotionNegative;
          } else {
            nodeStyle = styles.emotionNeutral;
          }
        } else if (sectionNameUpper.includes('CUSTOMER')) {
          nodeStyle = styles.customerAction;
        } else if (sectionNameUpper.includes('FRONTSTAGE')) {
          nodeStyle = styles.frontstage;
        } else if (sectionNameUpper.includes('BACKSTAGE')) {
          nodeStyle = styles.backstage;
        } else if (sectionNameUpper.includes('SUPPORT')) {
          nodeStyle = styles.support;
        } else if (nodeData.type === 'start') {
          nodeStyle = styles.start;
        } else if (nodeData.type === 'end') {
          nodeStyle = styles.end;
        } else if (nodeData.type === 'decision') {
          nodeStyle = styles.decision;
        } else {
          nodeStyle = styles.process;
        }
        
        // Apply the style
        applyNodeStyle(shape, nodeStyle);
        
        // Add shape to section
        section.appendChild(shape);
        
        nodes.set(nodeData.id, shape);
      }
    }
    
    // Add centerline reference for Emotions section
    if (isEmotionsSection) {
      const centerLine = figma.createLine();
      centerLine.name = 'Emotion Baseline';
      centerLine.x = 0;
      centerLine.y = sectionHeight / 2;
      centerLine.resize(totalWidth, 0);
      centerLine.strokes = [{ type: 'SOLID', color: { r: 0.7, g: 0.7, b: 0.7 } }];
      centerLine.strokeWeight = 1;
      centerLine.dashPattern = [5, 5];
      centerLine.opacity = 0.5;
      
      section.appendChild(centerLine);
    }
    
    currentY += sectionHeight;
  }
  
  // Check if this is a Customer Journey Map or Experience Map (no connectors)
  // These are timeline-based, not flow-based
  const isTimelineMap = sectionOrder.some(section => 
    ['Phases', 'Actions', 'Thoughts', 'Emotions', 'Touchpoints', 'Channels'].includes(section)
  );
  
  // Create connectors between nodes (only for Service Blueprints, not Journey/Experience Maps)
  if (!isTimelineMap) {
    for (const step of flow) {
      const fromNode = nodes.get(step.id);
      if (!fromNode || !step.next) continue;
      
      if (typeof step.next === 'string') {
        const toNode = nodes.get(step.next);
        if (toNode) {
          createConnector(fromNode, toNode, connectors);
        }
      } else if (Array.isArray(step.next)) {
        for (const nextId of step.next) {
          const toNode = nodes.get(nextId);
          if (toNode) {
            createConnector(fromNode, toNode, connectors);
          }
        }
      } else if (typeof step.next === 'object') {
        for (const [label, nextId] of Object.entries(step.next)) {
          const toNode = nodes.get(nextId as string);
          if (toNode) {
            createConnector(fromNode, toNode, connectors, label);
          }
        }
      }
    }
  }
  
  console.log('Created', figmaSections.length, 'sections with', nodes.size, 'nodes');
  
  // Wrap everything in a parent section with the template name if provided
  if (templateName && figmaSections.length > 0) {
    // For swim-lane diagrams, only use sections for bounds (connectors follow nodes automatically)
    const allContent = [...figmaSections];
    const minX = Math.min(...allContent.map(n => n.x));
    const minY = Math.min(...allContent.map(n => n.y));
    const maxX = Math.max(...allContent.map(n => n.x + n.width));
    const maxY = Math.max(...allContent.map(n => n.y + n.height));
    
    const wrapperSection = figma.createSection();
    wrapperSection.name = templateName;
    wrapperSection.x = minX - 20; // Add padding
    wrapperSection.y = minY - 20;
    wrapperSection.resizeWithoutConstraints(maxX - minX + 40, maxY - minY + 40);
    wrapperSection.fills = []; // Transparent wrapper
    
    // Adjust positions to be relative to wrapper section before appending
    const offsetX = wrapperSection.x;
    const offsetY = wrapperSection.y;
    
    // Append sections (adjust their positions)
    for (const section of figmaSections) {
      section.x -= offsetX;
      section.y -= offsetY;
      wrapperSection.appendChild(section);
    }
    
    // Append connectors (they don't need position adjustment - they follow their endpoint nodes)
    for (const connector of connectors) {
      wrapperSection.appendChild(connector);
    }
  }
}

/**
 * Parse flow data to extract swim-lane sections and phases
 * Supports Service Blueprints and Customer Journey Maps
 * Service Blueprint order: Phases → Touchpoints → Customer → Frontstage → Backstage → Process
 * Customer Journey order: Phases → Actions → Thoughts → Emotions → Touchpoints
 */
function parseServiceBlueprintData(flow: any[]): {
  sections: Map<string, Array<{ id: string; label: string; type: string; phase: number }>>;
  sectionOrder: string[];
  maxPhase: number;
} {
  const sections = new Map<string, Array<{ id: string; label: string; type: string; phase: number }>>();
  const phaseCounter = new Map<string, number>();
  let maxPhase = 0;
  
  // Define section ordering (top to bottom)
  const sectionPriority: { [key: string]: number } = {
    // Service Blueprint sections
    'Phases': 0,
    'Phase': 0,
    'PHASE': 0,
    'Touchpoints': 1,
    'Touchpoint': 1,
    'Customer': 2,
    'CUSTOMER': 2,
    'Frontstage': 3,
    'FRONTSTAGE': 3,
    'Backstage': 4,
    'BACKSTAGE': 4,
    'Process': 5,
    'PROCESS': 5,
    'Support': 5,
    // Customer Journey Map / Experience Map sections
    'Actions': 1,
    'Thoughts': 2,
    'Emotions': 3,
    'Channels': 4
  };
  
  for (const step of flow) {
    // Extract section name from label [SectionName]
    const sectionMatch = step.label.match(/^\[(.*?)\]/);
    const sectionName = sectionMatch ? sectionMatch[1] : 'Customer';
    
    // Get or initialize section array
    if (!sections.has(sectionName)) {
      sections.set(sectionName, []);
      phaseCounter.set(sectionName, 0);
    }
    
    // Get phase from step.phase property or auto-assign sequentially
    const phase = step.phase !== undefined ? step.phase : (phaseCounter.get(sectionName) || 0);
    phaseCounter.set(sectionName, phase + 1);
    maxPhase = Math.max(maxPhase, phase);
    
    // Add to section
    sections.get(sectionName)!.push({
      id: step.id,
      label: step.label,
      type: step.type || 'process',
      phase
    });
  }
  
  // Sort sections by priority
  const sectionOrder = Array.from(sections.keys()).sort((a, b) => {
    const priorityA = sectionPriority[a] ?? 999;
    const priorityB = sectionPriority[b] ?? 999;
    return priorityA - priorityB;
  });
  
  return { sections, sectionOrder, maxPhase };
}

/**
 * Determine emotion sentiment from label text for vertical positioning
 */
function getEmotionSentiment(label: string): 'positive' | 'neutral' | 'negative' {
  const text = label.toLowerCase();
  
  // Positive emotions
  const positiveWords = [
    'curious', 'excited', 'delighted', 'motivated', 'confident', 
    'proud', 'hopeful', 'happy', 'satisfied', 'relieved', 'grateful',
    'pleased', 'enthusiastic',
    '😊', '😃', '😍', '💪', '🌟', '🎯', '✨', '🙌', '😅'
  ];
  
  // Negative emotions  
  const negativeWords = [
    'frustrated', 'anxious', 'angry', 'disappointed', 'confused',
    'overwhelmed', 'skeptical', 'worried', 'stressed', 'annoyed',
    'nervous', 'sad',
    '😟', '😠', '😞', '😰', '😩', '😬', '🤬'
  ];
  
  // Neutral emotions
  const neutralWords = [
    'uncertain', 'impatient', 'thinking', 'considering', 'waiting',
    '🤔', '😐', '🤷'
  ];
  
  // Check for matches
  for (const word of positiveWords) {
    if (text.includes(word)) return 'positive';
  }
  
  for (const word of negativeWords) {
    if (text.includes(word)) return 'negative';
  }
  
  for (const word of neutralWords) {
    if (text.includes(word)) return 'neutral';
  }
  
  // Default to neutral if unknown
  return 'neutral';
}

/**
 * Get line of separation name based on section
 */
function getLineOfSeparationName(sectionName: string): string {
  const upper = sectionName.toUpperCase();
  if (upper.includes('FRONTSTAGE')) return '━━━ LINE OF INTERACTION ━━━';
  if (upper.includes('BACKSTAGE')) return '━━━ LINE OF VISIBILITY ━━━';
  if (upper.includes('PROCESS') || upper.includes('SUPPORT')) return '━━━ LINE OF INTERNAL INTERACTION ━━━';
  return '';
}

/**
 * Get section color based on section name
 */
function getSectionColor(sectionName: string): { r: number; g: number; b: number } {
  const upper = sectionName.toUpperCase();
  
  const colorMap: { [key: string]: { r: number; g: number; b: number } } = {
    // Service Blueprint sections
    'PHASES': { r: 0.97, g: 0.97, b: 0.97 },        // Very light gray
    'PHASE': { r: 0.97, g: 0.97, b: 0.97 },
    'TOUCHPOINTS': { r: 0.95, g: 0.93, b: 0.98 },   // Very light purple
    'TOUCHPOINT': { r: 0.95, g: 0.93, b: 0.98 },
    'CUSTOMER': { r: 0.93, g: 0.95, b: 0.98 },      // Very light blue
    'FRONTSTAGE': { r: 0.93, g: 0.98, b: 0.95 },    // Very light green
    'BACKSTAGE': { r: 0.98, g: 0.96, b: 0.93 },     // Very light yellow
    'PROCESS': { r: 0.98, g: 0.95, b: 0.95 },       // Very light red
    'SUPPORT': { r: 0.98, g: 0.95, b: 0.95 },
    // Customer Journey Map / Experience Map sections
    'ACTIONS': { r: 0.93, g: 0.95, b: 0.98 },       // Very light blue
    'THOUGHTS': { r: 0.98, g: 0.96, b: 0.98 },      // Very light pink
    'EMOTIONS': { r: 0.98, g: 0.98, b: 0.93 },      // Very light yellow-green
    'CHANNELS': { r: 0.95, g: 0.98, b: 0.96 }       // Very light mint
  };
  
  // Check for matches
  for (const [key, color] of Object.entries(colorMap)) {
    if (upper.includes(key)) return color;
  }
  
  return { r: 0.96, g: 0.96, b: 0.96 }; // Default very light gray
}

/**
 * Force-directed layout optimization to prevent node overlaps
 * Uses physics simulation to spread nodes apart naturally
 */
function optimizeLayoutWithForces(
  nodePositions: Map<string, { x: number; y: number; level: number; width: number; height: number }>,
  iterations: number = 50
): void {
  const REPULSION_FORCE = 50000; // Nodes repel each other
  const ATTRACTION_FORCE = 0.01; // Same-level nodes attract slightly
  const MIN_DISTANCE = 400; // Minimum distance between nodes
  const DAMPING = 0.85; // Reduce oscillation
  
  // Convert to array for easier iteration
  const nodes = Array.from(nodePositions.entries()).map(([id, pos]) => ({
    id,
    x: pos.x,
    y: pos.y,
    level: pos.level,
    width: pos.width || 300,
    height: pos.height || 100,
    vx: 0,
    vy: 0
  }));
  
  for (let iter = 0; iter < iterations; iter++) {
    // Calculate forces
    for (let i = 0; i < nodes.length; i++) {
      const nodeA = nodes[i];
      
      for (let j = i + 1; j < nodes.length; j++) {
        const nodeB = nodes[j];
        
        const dx = nodeB.x - nodeA.x;
        const dy = nodeB.y - nodeA.y;
        const distance = Math.sqrt(dx * dx + dy * dy) || 1;
        
        // Repulsion force (stronger when close)
        if (distance < MIN_DISTANCE * 2) {
          const repulsion = REPULSION_FORCE / (distance * distance);
          const fx = (dx / distance) * repulsion;
          const fy = (dy / distance) * repulsion;
          
          nodeA.vx -= fx;
          nodeA.vy -= fy;
          nodeB.vx += fx;
          nodeB.vy += fy;
        }
        
        // Same-level attraction (keep nodes at same level roughly aligned)
        if (nodeA.level === nodeB.level) {
          const attraction = ATTRACTION_FORCE * distance;
          const fy = (dy / distance) * attraction;
          nodeA.vy += fy * 0.1;
          nodeB.vy -= fy * 0.1;
        }
      }
    }
    
    // Apply forces
    for (const node of nodes) {
      node.x += node.vx;
      node.y += node.vy;
      
      // Damping
      node.vx *= DAMPING;
      node.vy *= DAMPING;
    }
  }
  
  // Update positions
  for (const node of nodes) {
    const pos = nodePositions.get(node.id)!;
    pos.x = node.x;
    pos.y = node.y;
  }
}

/**
 * Detect and resolve overlapping nodes
 */
function resolveOverlaps(
  nodePositions: Map<string, { x: number; y: number; level: number; width: number; height: number }>,
  isHorizontal: boolean
): void {
  const nodes = Array.from(nodePositions.entries());
  const PADDING = 50;
  
  // Sort by level, then by position
  nodes.sort(([, a], [, b]) => {
    if (a.level !== b.level) return a.level - b.level;
    return isHorizontal ? a.y - b.y : a.x - b.x;
  });
  
  // Check for overlaps and resolve
  for (let i = 0; i < nodes.length; i++) {
    const [idA, posA] = nodes[i];
    
    for (let j = i + 1; j < nodes.length; j++) {
      const [idB, posB] = nodes[j];
      
      // Calculate bounding boxes
      const boxA = {
        left: posA.x - posA.width / 2,
        right: posA.x + posA.width / 2,
        top: posA.y - posA.height / 2,
        bottom: posA.y + posA.height / 2
      };
      
      const boxB = {
        left: posB.x - posB.width / 2,
        right: posB.x + posB.width / 2,
        top: posB.y - posB.height / 2,
        bottom: posB.y + posB.height / 2
      };
      
      // Check for overlap
      const overlapX = boxA.right + PADDING > boxB.left && boxA.left - PADDING < boxB.right;
      const overlapY = boxA.bottom + PADDING > boxB.top && boxA.top - PADDING < boxB.bottom;
      
      if (overlapX && overlapY) {
        // Calculate overlap amounts
        const overlapAmountX = Math.min(
          boxA.right - boxB.left + PADDING,
          boxB.right - boxA.left + PADDING
        );
        const overlapAmountY = Math.min(
          boxA.bottom - boxB.top + PADDING,
          boxB.bottom - boxA.top + PADDING
        );
        
        // Move nodes apart in the direction of least overlap
        if (posA.level === posB.level) {
          // Same level - push apart perpendicular to flow direction
          if (isHorizontal) {
            const moveY = overlapAmountY / 2;
            posA.y -= moveY;
            posB.y += moveY;
          } else {
            const moveX = overlapAmountX / 2;
            posA.x -= moveX;
            posB.x += moveX;
          }
        } else {
          // Different levels - push apart perpendicular only
          if (isHorizontal) {
            if (overlapY && overlapAmountY > 0) {
              const moveY = overlapAmountY / 2;
              if (posB.y > posA.y) {
                posB.y += moveY;
              } else {
                posA.y += moveY;
              }
            }
          } else {
            if (overlapX && overlapAmountX > 0) {
              const moveX = overlapAmountX / 2;
              if (posB.x > posA.x) {
                posB.x += moveX;
              } else {
                posA.x += moveX;
              }
            }
          }
        }
      }
    }
  }
}

/**
 * Calculate dynamic spacing based on node density at each level
 */
function calculateDynamicSpacing(
  nodesByLevel: Map<number, string[]>,
  baseSpacing: number
): number {
  let maxNodesAtLevel = 0;
  
  nodesByLevel.forEach((nodes) => {
    maxNodesAtLevel = Math.max(maxNodesAtLevel, nodes.length);
  });
  
  // Increase spacing for denser levels
  if (maxNodesAtLevel > 10) return baseSpacing * 1.5;
  if (maxNodesAtLevel > 5) return baseSpacing * 1.2;
  return baseSpacing;
}

/**
 * Create a matrix/swimlane diagram (Customer Journey or Service Blueprint)
 */
async function createMatrixDiagram(
  matrixData: { type: string; data: any },
  nodes: Map<string, ShapeWithTextNode>,
  connectors: ConnectorNode[],
  templateName?: string
): Promise<void> {
  // Get styles for this diagram type
  const diagramType = matrixData.type || 'customer-journey';
  const styles = getStylesForDiagramType(diagramType);
  console.log(`🎨 Using ${diagramType} styles`);
  
  const COLUMN_WIDTH = 300;
  const ROW_HEIGHT = 150;
  const HEADER_HEIGHT = 80;
  const LABEL_WIDTH = 200;
  const PADDING = 20;
  
  // Calculate starting position
  let startX = 0;
  let startY = 0;
  
  const existingNodes = figma.currentPage.children.filter(
    node => node.type === 'SHAPE_WITH_TEXT' || node.type === 'TEXT'
  );
  
  if (existingNodes.length > 0) {
    const maxX = Math.max(...existingNodes.map(node => node.x + node.width));
    startX = maxX + 600;
  }
  
  // Support both 'stages' (old format), 'phases' (AI response format), and 'swimlanes' (service blueprint)
  const stages = matrixData.data.swimlanes || matrixData.data.stages || matrixData.data.phases || [];
  const numColumns = stages.length;
  
  if (matrixData.type === 'customer-journey' || matrixData.type === 'experience-map') {
    // Customer Journey Map: Rows = Actions, Touchpoints, Thoughts, Emotions, Pain Points, Opportunities
    const rows = ['Actions', 'Touchpoints', 'Thoughts', 'Emotions', 'Pain Points', 'Opportunities'];
    
    // Create column headers (stage names)
    stages.forEach((stage: any, colIndex: number) => {
      const x = startX + LABEL_WIDTH + colIndex * COLUMN_WIDTH + PADDING;
      const y = startY + PADDING;
      const header = createShape('SQUARE', x, y, stage.name, styles.phase.fill);
      applyNodeStyle(header, styles.phase);
      header.resize(COLUMN_WIDTH - PADDING, HEADER_HEIGHT);
      nodes.set(`header-${colIndex}`, header);
    });
    
    // Create row labels and cells
    rows.forEach((rowLabel, rowIndex) => {
      const rowY = startY + HEADER_HEIGHT + PADDING + rowIndex * ROW_HEIGHT + PADDING;
      
      // Row label
      const label = createShape('SQUARE', startX + PADDING, rowY, rowLabel, styles.sectionBackground);
      label.resize(LABEL_WIDTH - PADDING, ROW_HEIGHT - PADDING);
      nodes.set(`label-${rowIndex}`, label);
      
      // Cells for each stage
      stages.forEach((stage: any, colIndex: number) => {
        const x = startX + LABEL_WIDTH + colIndex * COLUMN_WIDTH + PADDING;
        const y = rowY;
        
        let content = '';
        let nodeStyle = styles.process; // Default style
        
        switch (rowLabel) {
          case 'Actions':
            content = Array.isArray(stage.actions) ? stage.actions.join('\n') : '';
            nodeStyle = styles.action;
            break;
          case 'Touchpoints':
            content = Array.isArray(stage.touchpoints) ? stage.touchpoints.join('\n') : '';
            nodeStyle = styles.touchpoint;
            break;
          case 'Thoughts':
            content = Array.isArray(stage.thoughts) ? stage.thoughts.join('\n') : '';
            nodeStyle = styles.process;
            break;
          case 'Emotions':
            // Support both string and array formats
            content = Array.isArray(stage.emotions) ? stage.emotions.join('\n') : (stage.emotions || '');
            // Detect emotion sentiment
            const emotionLower = content.toLowerCase();
            if (emotionLower.includes('happy') || emotionLower.includes('excited') || emotionLower.includes('satisfied') || 
                emotionLower.includes('grateful') || emotionLower.includes('delighted') || emotionLower.includes('confident')) {
              nodeStyle = styles.emotionPositive;
            } else if (emotionLower.includes('frustrated') || emotionLower.includes('angry') || emotionLower.includes('confused') || 
                       emotionLower.includes('anxious') || emotionLower.includes('overwhelmed') || emotionLower.includes('skeptical')) {
              nodeStyle = styles.emotionNegative;
            } else {
              nodeStyle = styles.emotionNeutral;
            }
            break;
          case 'Pain Points':
            content = Array.isArray(stage.painPoints) ? stage.painPoints.join('\n') : '';
            nodeStyle = styles.emotionNegative;
            break;
          case 'Opportunities':
            content = Array.isArray(stage.opportunities) ? stage.opportunities.join('\n') : '';
            nodeStyle = styles.emotionPositive;
            break;
        }
        
        if (content) {
          const cell = createShape('SQUARE', x, y, content, nodeStyle.fill);
          applyNodeStyle(cell, nodeStyle);
          cell.resize(COLUMN_WIDTH - PADDING, ROW_HEIGHT - PADDING);
          nodes.set(`cell-${rowIndex}-${colIndex}`, cell);
        }
      });
    });
    
  } else if (matrixData.type === 'service-blueprint') {
    // Service Blueprint: Rows = Customer Actions, Frontstage, Backstage, Support, Evidence
    const rows = ['Customer Actions', 'Frontstage', 'Backstage', 'Support', 'Evidence'];
    
    // Create column headers
    stages.forEach((stage: any, colIndex: number) => {
      const x = startX + LABEL_WIDTH + colIndex * COLUMN_WIDTH + PADDING;
      const y = startY + PADDING;
      const header = createShape('SQUARE', x, y, stage.name, styles.phase.fill);
      applyNodeStyle(header, styles.phase);
      header.resize(COLUMN_WIDTH - PADDING, HEADER_HEIGHT);
      nodes.set(`header-${colIndex}`, header);
    });
    
    // Create row labels and cells
    rows.forEach((rowLabel, rowIndex) => {
      const rowY = startY + HEADER_HEIGHT + PADDING + rowIndex * ROW_HEIGHT + PADDING;
      
      // Row label
      const label = createShape('SQUARE', startX + PADDING, rowY, rowLabel, styles.sectionBackground);
      label.resize(LABEL_WIDTH - PADDING, ROW_HEIGHT - PADDING);
      nodes.set(`label-${rowIndex}`, label);
      
      // Cells for each stage
      stages.forEach((stage: any, colIndex: number) => {
        const x = startX + LABEL_WIDTH + colIndex * COLUMN_WIDTH + PADDING;
        const y = rowY;
        
        let content = '';
        let nodeStyle = styles.process; // Default style
        
        switch (rowLabel) {
          case 'Customer Actions':
            content = Array.isArray(stage.customerActions) ? stage.customerActions.join('\n') : '';
            nodeStyle = styles.customerAction;
            break;
          case 'Frontstage':
            // Support multiple field name variations
            const frontstageData = stage.frontstageActions || stage.frontstage || stage.frontStage || [];
            content = Array.isArray(frontstageData) ? frontstageData.join('\n') : '';
            nodeStyle = styles.frontstage;
            break;
          case 'Backstage':
            // Support multiple field name variations
            const backstageData = stage.backstageActions || stage.backstage || stage.backStage || [];
            content = Array.isArray(backstageData) ? backstageData.join('\n') : '';
            nodeStyle = styles.backstage;
            break;
          case 'Support':
            // Support multiple field name variations
            const supportData = stage.supportProcesses || stage.support || [];
            content = Array.isArray(supportData) ? supportData.join('\n') : '';
            nodeStyle = styles.support;
            break;
          case 'Evidence':
            content = Array.isArray(stage.evidence) ? stage.evidence.join('\n') : '';
            nodeStyle = styles.touchpoint;
            break;
        }
        
        if (content) {
          const cell = createShape('SQUARE', x, y, content, nodeStyle.fill);
          applyNodeStyle(cell, nodeStyle);
          cell.resize(COLUMN_WIDTH - PADDING, ROW_HEIGHT - PADDING);
          nodes.set(`cell-${rowIndex}-${colIndex}`, cell);
        }
      });
    });
  }
  
  console.log(`[MATRIX] Created ${nodes.size} cells in ${numColumns} columns`);
}

/**
 * Create a flowchart from flow array
 * Layout: vertical main flow, horizontal branches
 */
async function createFlowchartDiagram(
  flow: any[],
  nodes: Map<string, ShapeWithTextNode>,
  connectors: ConnectorNode[],
  templateName?: string,
  diagramType?: string,
  layoutDirection?: string
): Promise<void> {
  // Get styles for this diagram type (default to user-flow for flowcharts)
  const styles = getStylesForDiagramType(diagramType || 'user-flow');
  console.log(`🎨 Using ${diagramType || 'user-flow'} styles for flowchart`);
  
  // Determine layout direction (default to horizontal for better readability)
  const isVertical = layoutDirection === 'vertical';
  const isHorizontal = layoutDirection === 'horizontal' || !layoutDirection;
  console.log(`🎨 Layout direction: ${isVertical ? 'VERTICAL' : 'HORIZONTAL'}${layoutDirection ? '' : ' (default)'}`);
  
  const nodePositions = new Map<string, { x: number; y: number; level: number; width: number; height: number }>();
  let VERTICAL_SPACING = 500;  // Base spacing for vertical separation
  let HORIZONTAL_SPACING = 700;  // Base spacing for horizontal separation
  const DIAGRAM_SPACING = 800;  // Space between diagrams
  const USE_FORCE_OPTIMIZATION = true; // Enable physics-based layout optimization
  
  // Calculate starting position
  let startX = 0;
  let startY = 0;
  
  const existingNodes = figma.currentPage.children.filter(
    node => node.type === 'SHAPE_WITH_TEXT' || node.type === 'CONNECTOR' || node.type === 'SECTION' || node.type === 'TEXT'
  );
  
  if (existingNodes.length > 0) {
    const maxX = Math.max(...existingNodes.map(node => node.x + node.width));
    startX = maxX + DIAGRAM_SPACING;
  }
  
  // Build adjacency map for flow structure
  const flowMap = new Map<string, any>();
  flow.forEach(step => {
    if (step.id) flowMap.set(step.id, step);
  });
  
  // Find start node (type=start or first node)
  const startNode = flow.find(s => s.type === 'start') || flow[0];
  if (!startNode) return;
  
  // First pass: Calculate levels for all nodes using BFS from all entry points
  // This handles diagrams with multiple disconnected subgraphs
  const nodeLevels = new Map<string, number>();
  const levelAssignmentQueue: Array<{ id: string; level: number }> = [];
  const levelVisited = new Set<string>();
  
  // Start with the main start node
  levelAssignmentQueue.push({ id: startNode.id, level: 0 });
  
  while (levelAssignmentQueue.length > 0) {
    const current = levelAssignmentQueue.shift()!;
    if (levelVisited.has(current.id)) continue;
    levelVisited.add(current.id);
    
    nodeLevels.set(current.id, current.level);
    
    const step = flowMap.get(current.id);
    if (!step || !step.next) continue;
    
    let nextItems: string[] = [];
    if (typeof step.next === 'string') {
      nextItems = [step.next];
    } else if (Array.isArray(step.next)) {
      nextItems = step.next;
    } else if (typeof step.next === 'object') {
      nextItems = Object.values(step.next) as string[];
    }
    
    nextItems.forEach(nextId => {
      if (!levelVisited.has(nextId)) {
        levelAssignmentQueue.push({ id: nextId, level: current.level + 1 });
      }
    });
  }
  
  // Handle disconnected nodes (nodes not reachable from start node)
  // These are additional entry points like "PM" or "TECH" in bronze.json
  flow.forEach(step => {
    if (!levelVisited.has(step.id)) {
      console.log(`⚠️ Found disconnected entry point: ${step.id}`);
      // Start a new BFS from this disconnected node
      levelAssignmentQueue.push({ id: step.id, level: 0 });
      
      while (levelAssignmentQueue.length > 0) {
        const current = levelAssignmentQueue.shift()!;
        if (levelVisited.has(current.id)) continue;
        levelVisited.add(current.id);
        
        nodeLevels.set(current.id, current.level);
        
        const currentStep = flowMap.get(current.id);
        if (!currentStep || !currentStep.next) continue;
        
        let nextItems: string[] = [];
        if (typeof currentStep.next === 'string') {
          nextItems = [currentStep.next];
        } else if (Array.isArray(currentStep.next)) {
          nextItems = currentStep.next;
        } else if (typeof currentStep.next === 'object') {
          nextItems = Object.values(currentStep.next) as string[];
        }
        
        nextItems.forEach(nextId => {
          if (!levelVisited.has(nextId)) {
            levelAssignmentQueue.push({ id: nextId, level: current.level + 1 });
          }
        });
      }
    }
  });
  
  // Second pass: Group nodes by level and assign branch indices
  const nodesByLevel = new Map<number, string[]>();
  nodeLevels.forEach((level, nodeId) => {
    if (!nodesByLevel.has(level)) {
      nodesByLevel.set(level, []);
    }
    nodesByLevel.get(level)!.push(nodeId);
  });
  
  // Check if this is a hierarchical tree (site map) by counting parent-child relationships
  let isHierarchicalTree = false;
  let totalBranches = 0;
  flow.forEach(step => {
    if (step.next && typeof step.next === 'object' && !Array.isArray(step.next)) {
      const branchCount = Object.keys(step.next).length;
      if (branchCount > 2) {
        isHierarchicalTree = true; // Multiple children indicates tree structure
      }
      totalBranches += branchCount;
    }
  });
  
  console.log(`🌳 Detected ${isHierarchicalTree ? 'HIERARCHICAL TREE' : 'LINEAR FLOW'} structure (${totalBranches} branches)`);
  
  // Calculate dynamic spacing based on node density
  VERTICAL_SPACING = calculateDynamicSpacing(nodesByLevel, 500);
  HORIZONTAL_SPACING = calculateDynamicSpacing(nodesByLevel, 700);
  
  // Adjust spacing for tree layouts to prevent overlaps
  if (isHierarchicalTree) {
    VERTICAL_SPACING = Math.max(350, VERTICAL_SPACING);  // Tighter vertical spacing for trees
    HORIZONTAL_SPACING = Math.max(900, HORIZONTAL_SPACING * 1.3);  // Much wider horizontal spacing
    console.log(`📏 Using tree layout spacing: V=${VERTICAL_SPACING}, H=${HORIZONTAL_SPACING}`);
  } else {
    console.log(`📏 Using dynamic spacing: V=${VERTICAL_SPACING}, H=${HORIZONTAL_SPACING}`);
  }
  
  // Use tree layout for hierarchical structures, level-based for linear flows
  const nodeBranchIndices = new Map<string, number>();
  
  if (isHierarchicalTree && isHorizontal) {
    // Tree layout: Calculate positions based on parent-child relationships
    // Use a simpler algorithm that spaces children evenly without recursive explosion
    
    const assignTreeIndices = (nodeId: string, branchIndex: number, branchSpread: number = 10): void => {
      const node = flowMap.get(nodeId);
      
      // Assign this node its branch index
      nodeBranchIndices.set(nodeId, branchIndex);
      
      if (!node || !node.next) return;
      
      const children = typeof node.next === 'object' && !Array.isArray(node.next)
        ? Object.values(node.next)
        : (Array.isArray(node.next) ? node.next : [node.next]);
      
      const numChildren = children.filter((c: any) => typeof c === 'string').length;
      if (numChildren === 0) return;
      
      // Space children evenly around the parent's branch index
      // Use smaller spread to prevent explosion
      const childSpread = Math.min(branchSpread, numChildren * 2);
      const startOffset = -(numChildren - 1) * childSpread / 2;
      
      children.forEach((childId: any, idx: number) => {
        if (typeof childId === 'string' && !nodeBranchIndices.has(childId)) {
          const childBranchIndex = branchIndex + startOffset + (idx * childSpread);
          assignTreeIndices(childId, childBranchIndex, childSpread * 0.7);
        }
      });
    };
    
    assignTreeIndices(startNode.id, 0);
    
  } else {
    // Linear layout: Original level-based positioning
    nodesByLevel.forEach((nodeIds, level) => {
      nodeIds.forEach((nodeId, index) => {
        // Add extra spacing for better vertical distribution
        // Multiply index by 1.5 to create more spread between branches at same level
        nodeBranchIndices.set(nodeId, index * 1.5);
      });
    });
  }
  
  // Calculate vertical centering offset for horizontal layouts
  // Ensure offset doesn't create negative positions
  const maxBranchIndex = Math.max(...Array.from(nodeBranchIndices.values()));
  const minBranchIndex = Math.min(...Array.from(nodeBranchIndices.values()));
  const verticalCenterOffset = isHorizontal ? -(minBranchIndex * VERTICAL_SPACING) : 0;
  
  // Third pass: Create shapes at calculated positions
  // Detect disconnected subgraphs and space them out horizontally
  const visited = new Set<string>();
  const renderQueue: Array<{ id: string; subgraphIndex: number }> = [];
  
  // Build bidirectional connection map (both forward and backward links)
  const connections = new Map<string, Set<string>>();
  flow.forEach(step => {
    if (!step.id) return;
    if (!connections.has(step.id)) connections.set(step.id, new Set());
    
    // Add forward connections
    if (step.next) {
      let nextItems: string[] = [];
      if (typeof step.next === 'string') {
        nextItems = [step.next];
      } else if (Array.isArray(step.next)) {
        nextItems = step.next;
      } else if (typeof step.next === 'object') {
        nextItems = Object.values(step.next) as string[];
      }
      
      nextItems.forEach(nextId => {
        connections.get(step.id)!.add(nextId);
        // Add backward connection
        if (!connections.has(nextId)) connections.set(nextId, new Set());
        connections.get(nextId)!.add(step.id);
      });
    }
  });
  
  // Identify disconnected subgraphs using BFS with bidirectional traversal
  const subgraphs: string[][] = [];
  const nodeToSubgraph = new Map<string, number>();
  
  flow.forEach(step => {
    if (!step.id || nodeToSubgraph.has(step.id)) return;
    
    // Start new subgraph
    const subgraph: string[] = [];
    const queue = [step.id];
    const subVisited = new Set<string>();
    
    while (queue.length > 0) {
      const currentId = queue.shift()!;
      if (subVisited.has(currentId)) continue;
      subVisited.add(currentId);
      
      subgraph.push(currentId);
      nodeToSubgraph.set(currentId, subgraphs.length);
      
      // Add all connected nodes (both forward and backward)
      const connectedNodes = connections.get(currentId) || new Set();
      connectedNodes.forEach(connectedId => {
        if (!subVisited.has(connectedId)) {
          queue.push(connectedId);
        }
      });
    }
    
    subgraphs.push(subgraph);
  });
  
  console.log(`🔍 Detected ${subgraphs.length} disconnected subgraph(s)`);
  
  // Add all nodes to render queue with their subgraph index
  flow.forEach(step => {
    if (step.id) {
      const subgraphIndex = nodeToSubgraph.get(step.id) || 0;
      renderQueue.push({ id: step.id, subgraphIndex });
    }
  });
  
  console.log(`📊 Rendering ${renderQueue.length} nodes across ${subgraphs.length} subgraph(s)`);
  
  // Calculate max dimensions per subgraph to space them properly
  const subgraphWidths = subgraphs.map((subgraph, idx) => {
    const maxLevel = Math.max(...subgraph.map(id => nodeLevels.get(id) || 0));
    return (maxLevel + 1) * HORIZONTAL_SPACING + 500; // Add padding
  });
  
  // Calculate X offsets for each subgraph
  const subgraphOffsets: number[] = [0];
  for (let i = 1; i < subgraphs.length; i++) {
    subgraphOffsets[i] = subgraphOffsets[i - 1] + subgraphWidths[i - 1] + DIAGRAM_SPACING;
  }
  
  const visitedSet = new Set<string>();
  
  while (renderQueue.length > 0) {
    const current = renderQueue.shift()!;
    if (visitedSet.has(current.id)) continue;
    visitedSet.add(current.id);
    
    const step = flowMap.get(current.id);
    if (!step) continue;
    
    const level = nodeLevels.get(current.id) || 0;
    const branchIndex = nodeBranchIndices.get(current.id) || 0;
    const subgraphOffset = subgraphOffsets[current.subgraphIndex] || 0;
    
    // Calculate position based on layout direction
    let finalX: number;
    let finalY: number;
    
    if (isHorizontal) {
      // Horizontal: X advances by level, Y varies by branch
      finalX = startX + subgraphOffset + level * HORIZONTAL_SPACING;
      finalY = startY + branchIndex * VERTICAL_SPACING + verticalCenterOffset;
    } else {
      // Vertical: Y advances by level, X varies by branch  
      finalX = startX + subgraphOffset + branchIndex * HORIZONTAL_SPACING;
      finalY = startY + level * VERTICAL_SPACING;
    }
    
    // Safety check: Ensure no negative positions
    finalY = Math.max(100, finalY);
    finalX = Math.max(100, finalX);
    
    console.log(`[Layout] Node ${step.id} at level ${level}, branch ${branchIndex}, position (${finalX}, ${finalY})`);
    
    // Clean label
    let cleanLabel = step.label || step.id;
    if (cleanLabel.match(/^\[.*\]: \{\.\.\.}$/)) continue;
    if (cleanLabel.endsWith('[]')) cleanLabel = cleanLabel.replace('[]', '');
    if (cleanLabel.match(/^step:\s/)) cleanLabel = cleanLabel.replace(/^step:\s*/, '');
    if (cleanLabel.match(/^description:\s/)) cleanLabel = cleanLabel.replace(/^description:\s*/, '');
    if (cleanLabel.match(/^\[\d+\]:\s/)) cleanLabel = cleanLabel.replace(/^\[\d+\]:\s*/, '');
    if (cleanLabel === 'null' || cleanLabel.trim() === '' || cleanLabel === '{}') continue;
    
    // Determine shape type and apply appropriate style
    let shapeType: 'SQUARE' | 'DIAMOND' | 'ROUNDED_RECTANGLE';
    let nodeStyle;
    
    switch (step.type) {
      case 'start':
        shapeType = 'ROUNDED_RECTANGLE';
        nodeStyle = styles.start;
        break;
      case 'end':
        shapeType = 'ROUNDED_RECTANGLE';
        nodeStyle = styles.end;
        break;
      case 'decision':
        shapeType = 'DIAMOND';
        nodeStyle = styles.decision;
        break;
      case 'process':
      default:
        shapeType = 'SQUARE';
        nodeStyle = styles.process;
        break;
    }
    
    // Create shape with styled appearance
    const shape = figma.createShapeWithText();
    shape.shapeType = shapeType;
    shape.x = finalX;
    shape.y = finalY;
    
    // Calculate size based on text content and shape type
    const charCount = cleanLabel.length;
    let nodeWidth = 300;
    let nodeHeight = 100;
    
    // For diamonds, maintain 1:1 aspect ratio
    if (shapeType === 'DIAMOND') {
      const estimatedSize = Math.max(150, Math.min(400, charCount * 7 + 60));
      nodeWidth = estimatedSize;
      nodeHeight = estimatedSize;
    } else if (charCount > 40) {
      // Allow expansion for long text in other shapes
      nodeWidth = Math.min(500, 300 + (charCount - 40) * 3);
    }
    
    shape.resize(nodeWidth, nodeHeight);
    shape.text.characters = cleanLabel;
    
    // Apply the style
    applyNodeStyle(shape, nodeStyle);
    
    shape.name = `${step.id}::${step.type}::${cleanLabel}`;
    
    nodes.set(step.id, shape);
    nodePositions.set(step.id, { 
      x: finalX, 
      y: finalY, 
      level: level,
      width: nodeWidth,
      height: nodeHeight
    });
  }
  
  // Apply layout optimizations to prevent overlaps
  console.log('🎯 Optimizing layout to prevent overlaps...');
  
  // Step 1: Resolve overlaps
  resolveOverlaps(nodePositions, isHorizontal);
  
  // Step 2: Apply force-directed optimization for complex diagrams
  if (USE_FORCE_OPTIMIZATION && nodes.size > 5) {
    const iterations = Math.min(50, nodes.size * 2); // More iterations for larger diagrams
    optimizeLayoutWithForces(nodePositions, iterations);
    console.log(`✅ Applied force-directed layout (${iterations} iterations)`);
  }
  
  // Step 3: Final overlap check and resolution
  resolveOverlaps(nodePositions, isHorizontal);
  
  // Update node positions based on optimization
  nodePositions.forEach((pos, nodeId) => {
    const node = nodes.get(nodeId);
    if (node) {
      node.x = pos.x;
      node.y = pos.y;
    }
  });
  
  console.log('✅ Layout optimization complete');
  
  // Create connectors
  for (const step of flow) {
    const fromNode = nodes.get(step.id);
    if (!fromNode || !step.next) continue;
    
    if (typeof step.next === 'string') {
      const toNode = nodes.get(step.next);
      if (toNode) createConnector(fromNode, toNode, connectors);
    } else if (Array.isArray(step.next)) {
      step.next.forEach((nextId: string) => {
        const toNode = nodes.get(nextId);
        if (toNode) createConnector(fromNode, toNode, connectors);
      });
    } else if (typeof step.next === 'object') {
      Object.entries(step.next).forEach(([label, nextId]) => {
        const toNode = nodes.get(nextId as string);
        if (toNode) createConnector(fromNode, toNode, connectors, label);
      });
    }
  }
  
  console.log(`[DIAGRAM] Created ${nodes.size} nodes and ${connectors.length} connectors`);
}

/**
 * Create generic diagram from any JSON structure
 */
async function createGenericDiagram(
  data: any,
  nodes: Map<string, ShapeWithTextNode>,
  connectors: ConnectorNode[],
  templateName?: string
): Promise<void> {
  const allNodes: SceneNode[] = [];
  await createNodesFromData(data, 0, 0, allNodes, connectors, null);
  
  // Add to map
  allNodes.forEach((node, idx) => {
    nodes.set(`node_${idx}`, node as ShapeWithTextNode);
  });
  
  // Wrap everything in a parent section with the template name if provided
  if (templateName && allNodes.length > 0) {
    const minX = Math.min(...allNodes.map(n => n.x));
    const minY = Math.min(...allNodes.map(n => n.y));
    const maxX = Math.max(...allNodes.map(n => n.x + n.width));
    const maxY = Math.max(...allNodes.map(n => n.y + n.height));
    
    const wrapperSection = figma.createSection();
    wrapperSection.name = templateName;
    wrapperSection.x = minX - 20;
    wrapperSection.y = minY - 20;
    wrapperSection.resizeWithoutConstraints(maxX - minX + 40, maxY - minY + 40);
    wrapperSection.fills = [];
    
    // Adjust positions to be relative to wrapper section before appending
    const offsetX = wrapperSection.x;
    const offsetY = wrapperSection.y;
    
    for (const node of allNodes) {
      node.x -= offsetX;
      node.y -= offsetY;
      wrapperSection.appendChild(node);
    }
  }
}

/**
 * Recursively create diagram nodes from JSON data
 * Returns the Y position after all nodes are created
 */
async function createNodesFromData(
  data: any, 
  x: number, 
  y: number, 
  nodes: SceneNode[],
  connectors: ConnectorNode[],
  previousNode: SceneNode | null
): Promise<number> {
  const spacing = 150;
  const indent = 250;
  let currentY = y;
  let lastNode = previousNode;
  
  // Handle different data types
  if (data === null || data === undefined) {
    // Create a data node for null/undefined
    const shape = createShape('ROUNDED_RECTANGLE', x, currentY, 'null', { r: 0.9, g: 0.9, b: 0.9 });
    nodes.push(shape);
    if (lastNode) createConnector(lastNode, shape, connectors);
    return currentY + spacing;
  }
  
  if (typeof data === 'object') {
    if (Array.isArray(data)) {
      // Arrays - create parallelogram for each item
      for (let i = 0; i < data.length; i++) {
        const itemValue = data[i];
        
        // Skip placeholder objects like "[0]: {...}"
        if (typeof itemValue === 'object' && itemValue !== null) {
          // Don't create a placeholder node, just recurse into the object
          currentY = await createNodesFromData(itemValue, x + indent, currentY, nodes, connectors, lastNode);
          // Update lastNode to the last created node
          if (nodes.length > 0) {
            lastNode = nodes[nodes.length - 1];
          }
          continue;
        }
        
        // For primitive values, show them without the [index] prefix
        const displayText = String(itemValue).substring(0, 40);
        
        const shape = createShape('PARALLELOGRAM_RIGHT', x, currentY, displayText, { r: 0.8, g: 0.9, b: 1 });
        nodes.push(shape);
        
        if (lastNode) createConnector(lastNode, shape, connectors);
        lastNode = shape;
        currentY += spacing;
        
        // Recursively handle nested objects in arrays
        if (typeof itemValue === 'object' && itemValue !== null) {
          currentY = await createNodesFromData(itemValue, x + indent, currentY - spacing + 50, nodes, connectors, shape);
        }
      }
    } else {
      // Objects - create square for container, then children
      const keys = Object.keys(data);
      
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        const value = data[key];
        
        // Determine shape type based on value type
        let shapeType: 'SQUARE' | 'DIAMOND' | 'ROUNDED_RECTANGLE';
        let color: { r: number; g: number; b: number };
        let displayText: string;
        
        if (typeof value === 'boolean') {
          // Decision point - DIAMOND
          shapeType = 'DIAMOND';
          color = { r: 1, g: 0.9, b: 0.7 }; // Yellow
          displayText = `${key}?\n${value ? 'YES' : 'NO'}`;
        } else if (typeof value === 'object' && value !== null) {
          // Process/Container - SQUARE
          shapeType = 'SQUARE';
          color = { r: 0.7, g: 1, b: 0.8 }; // Green
          // Clean the label - remove [] and {} suffixes
          let cleanKey = key;
          if (cleanKey.endsWith('[]')) cleanKey = cleanKey.replace('[]', '');
          if (cleanKey.endsWith('{}')) cleanKey = cleanKey.replace('{}', '');
          displayText = cleanKey;
        } else {
          // Data - ROUNDED_RECTANGLE
          shapeType = 'ROUNDED_RECTANGLE';
          color = { r: 0.9, g: 0.95, b: 1 }; // Light blue
          const valueStr = String(value).substring(0, 40);
          
          // Clean the label - remove prefixes like "step:", "description:", "[0]:", etc.
          let cleanKey = key;
          let cleanValue = valueStr;
          
          // Remove common prefixes from key
          if (cleanKey.match(/^step:\s/)) cleanKey = cleanKey.replace(/^step:\s*/, '');
          if (cleanKey.match(/^description:\s/)) cleanKey = cleanKey.replace(/^description:\s*/, '');
          if (cleanKey.match(/^nextStep:\s/)) cleanKey = cleanKey.replace(/^nextStep:\s*/, '');
          if (cleanKey.match(/^\[\d+\]:\s/)) cleanKey = cleanKey.replace(/^\[\d+\]:\s*/, '');
          
          // If the key is just a structural marker, use only the value
          if (cleanKey === 'step' || cleanKey === 'description' || cleanKey === 'nextStep') {
            displayText = cleanValue;
          } else {
            displayText = `${cleanKey}: ${cleanValue}`;
          }
        }
        
        const shape = createShape(shapeType, x, currentY, displayText, color);
        nodes.push(shape);
        
        if (lastNode) createConnector(lastNode, shape, connectors);
        lastNode = shape;
        currentY += spacing;
        
        // Recursively handle nested objects
        if (typeof value === 'object' && value !== null) {
          currentY = await createNodesFromData(value, x + indent, currentY - spacing + 50, nodes, connectors, shape);
        }
      }
    }
  } else {
    // Primitive value - ROUNDED_RECTANGLE
    const displayText = String(data).substring(0, 50);
    const shape = createShape('ROUNDED_RECTANGLE', x, currentY, displayText, { r: 0.9, g: 0.95, b: 1 });
    nodes.push(shape);
    
    if (lastNode) createConnector(lastNode, shape, connectors);
    currentY += spacing;
  }
  
  return currentY;
}

/**
 * Helper function to create a shape with text
 */
function createShape(
  shapeType: 'SQUARE' | 'DIAMOND' | 'PARALLELOGRAM_RIGHT' | 'ROUNDED_RECTANGLE',
  x: number,
  y: number,
  text: string,
  color: { r: number; g: number; b: number }
): ShapeWithTextNode {
  const shape = figma.createShapeWithText();
  shape.shapeType = shapeType;
  shape.x = x;
  shape.y = y;
  
  // Set initial size
  const baseHeight = shapeType === 'DIAMOND' ? 120 : 100;
  shape.resize(250, baseHeight);
  
  // Set text content
  shape.text.characters = text;
  
  // Configure text
  shape.text.fontSize = 14;
  
  // Calculate required size based on text length
  const charCount = text.length;
  const minWidth = 200;
  const minHeight = baseHeight;
  
  // Estimate width based on character count (roughly 7px per char at 14pt)
  let estimatedWidth = Math.max(minWidth, Math.min(500, charCount * 7 + 40));
  
  // Estimate height based on text wrapping
  const charsPerLine = Math.floor(estimatedWidth / 7);
  const estimatedLines = Math.ceil(charCount / charsPerLine);
  let estimatedHeight = Math.max(minHeight, estimatedLines * 20 + 40);
  
  // For diamonds, maintain 1:1 aspect ratio (width = height)
  // Use the larger of the two dimensions to ensure text fits
  if (shapeType === 'DIAMOND') {
    const maxDimension = Math.max(estimatedWidth, estimatedHeight);
    estimatedWidth = maxDimension;
    estimatedHeight = maxDimension;
  }
  
  // Resize to fit text
  shape.resize(estimatedWidth, estimatedHeight);
  
  // Set fills and strokes
  shape.fills = [{ type: 'SOLID', color }];
  shape.strokes = [{ type: 'SOLID', color: { r: 0.5, g: 0.5, b: 0.5 } }];
  shape.strokeWeight = 2;
  
  return shape;
}

/**
 * Create a connector between two nodes with smart routing
 */
function createConnector(
  startNode: SceneNode,
  endNode: SceneNode,
  connectors: ConnectorNode[],
  label?: string
): void {
  const connector = figma.createConnector();
  
  // Calculate relative positions to determine best connection points
  const dx = endNode.x - startNode.x;
  const dy = endNode.y - startNode.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  // Smart magnet selection based on relative positions
  let startMagnet: 'AUTO' | 'TOP' | 'BOTTOM' | 'LEFT' | 'RIGHT' = 'AUTO';
  let endMagnet: 'AUTO' | 'TOP' | 'BOTTOM' | 'LEFT' | 'RIGHT' = 'AUTO';
  
  // Use directional magnets for clearer routing
  if (Math.abs(dx) > Math.abs(dy)) {
    // Horizontal flow dominates
    startMagnet = dx > 0 ? 'RIGHT' : 'LEFT';
    endMagnet = dx > 0 ? 'LEFT' : 'RIGHT';
  } else {
    // Vertical flow dominates
    startMagnet = dy > 0 ? 'BOTTOM' : 'TOP';
    endMagnet = dy > 0 ? 'TOP' : 'BOTTOM';
  }
  
  connector.connectorStart = {
    endpointNodeId: startNode.id,
    magnet: startMagnet
  };
  
  connector.connectorEnd = {
    endpointNodeId: endNode.id,
    magnet: endMagnet
  };
  
  // Choose connector style based on complexity
  // Use ELBOWED for complex routing, STRAIGHT for simple direct connections
  if (distance < 500 && Math.abs(dx - dy) < 100) {
    connector.connectorLineType = 'STRAIGHT';
  } else {
    connector.connectorLineType = 'ELBOWED';
  }
  
  // Style the connector
  connector.strokes = [{ type: 'SOLID', color: { r: 0.3, g: 0.3, b: 0.3 } }];
  connector.strokeWeight = 2;
  
  // Add arrow cap to show direction
  connector.connectorEndStrokeCap = 'ARROW_EQUILATERAL';
  
  // Store label in connector name for export
  if (label) {
    connector.name = `connector::${label}`;
  }
  
  connectors.push(connector);
}

async function handleExportDiagram(format: string, options: any): Promise<void> {
  console.log('Exporting diagram as', format);
  
  const selection = figma.currentPage.selection;
  
  if (selection.length === 0) {
    figma.ui.postMessage({
      type: 'error',
      message: 'Please select nodes to export'
    });
    return;
  }
  
  try {
    // Extract diagram data from selected nodes
    const flowData: any[] = [];
    const shapeNodes = selection.filter(node => node.type === 'SHAPE_WITH_TEXT') as ShapeWithTextNode[];
    const connectorNodes = selection.filter(node => node.type === 'CONNECTOR') as ConnectorNode[];
    
    console.log(`Found ${shapeNodes.length} shapes and ${connectorNodes.length} connectors`);
    
    // Check if we need to export styles
    const includeStyles = format === 'json-styled';
    
    // Build a map of FigJam node ID to flow item data
    const nodeIdToFlowId = new Map<string, string>();
    const flowItems = new Map<string, any>();
    
    // First pass: Extract all shape data from node names
    shapeNodes.forEach((shape) => {
      // Check if node name has our metadata format: "id::type::label"
      const nameParts = shape.name.split('::');
      
      console.log(`Node name: "${shape.name}", parts: ${nameParts.length}`);
      
      let id: string;
      let type: string;
      let label: string;
      
      if (nameParts.length === 3) {
        // We have stored metadata
        [id, type, label] = nameParts;
        console.log(`✅ Found metadata: id="${id}", type="${type}", label="${label}"`);
      } else {
        // Fallback: extract from shape properties
        id = shape.name || shape.text?.characters || `node_${shape.id}`;
        label = shape.text?.characters || 'Unlabeled';
        
        console.log(`⚠️ No metadata, using fallback: id="${id}", label="${label}"`);
        
        // Determine type based on shape
        if (shape.shapeType === 'ROUNDED_RECTANGLE') {
          type = 'start'; // Will refine based on context
        } else if (shape.shapeType === 'DIAMOND') {
          type = 'decision';
        } else {
          type = 'process';
        }
      }
      
      nodeIdToFlowId.set(shape.id, id);
      
      const itemData: any = {
        id,
        label,
        type,
        next: null // Will be filled in next pass
      };
      
      // Add style information if requested
      if (includeStyles) {
        itemData.style = {
          position: {
            x: shape.x,
            y: shape.y
          },
          size: {
            width: shape.width,
            height: shape.height
          },
          shapeType: typeof shape.shapeType === 'symbol' ? 'SQUARE' : shape.shapeType,
          fills: shape.fills && Array.isArray(shape.fills) ? shape.fills.map((fill: any) => {
            if (fill.type === 'SOLID' && fill.color) {
              return {
                type: 'SOLID',
                color: {
                  r: fill.color.r,
                  g: fill.color.g,
                  b: fill.color.b
                },
                opacity: fill.opacity ?? 1
              };
            }
            return { type: fill.type };
          }) : [],
          strokes: shape.strokes && Array.isArray(shape.strokes) ? shape.strokes.map((stroke: any) => {
            if (stroke.type === 'SOLID' && stroke.color) {
              return {
                type: 'SOLID',
                color: {
                  r: stroke.color.r,
                  g: stroke.color.g,
                  b: stroke.color.b
                },
                opacity: stroke.opacity ?? 1
              };
            }
            return { type: stroke.type };
          }) : [],
          strokeWeight: shape.strokeWeight ?? 1,
          cornerRadius: (shape as any).cornerRadius ?? 0,
          textStyle: shape.text ? {
            fontSize: shape.text.fontSize,
            fontName: typeof shape.text.fontName === 'symbol' ? null : {
              family: shape.text.fontName?.family ?? 'Inter',
              style: shape.text.fontName?.style ?? 'Regular'
            },
            fills: shape.text.fills && Array.isArray(shape.text.fills) ? shape.text.fills.map((fill: any) => {
              if (fill.type === 'SOLID' && fill.color) {
                return {
                  type: 'SOLID',
                  visible: fill.visible ?? true,
                  opacity: fill.opacity ?? 1,
                  blendMode: fill.blendMode ?? 'NORMAL',
                  color: {
                    r: fill.color.r,
                    g: fill.color.g,
                    b: fill.color.b
                  },
                  boundVariables: {}
                };
              }
              return { type: fill.type };
            }) : []
          } : null
        };
      }
      
      flowItems.set(id, itemData);
    });
    
    // Build connection map: from connector labels if they exist
    const connectionLabels = new Map<string, Map<string, string>>();
    
    connectorNodes.forEach(connector => {
      const connectorStart = connector.connectorStart;
      const connectorEnd = connector.connectorEnd;
      
      let startNodeId: string | undefined;
      let endNodeId: string | undefined;
      
      // Extract endpoint node IDs
      if (connectorStart && 'endpointNodeId' in connectorStart) {
        startNodeId = connectorStart.endpointNodeId;
      }
      if (connectorEnd && 'endpointNodeId' in connectorEnd) {
        endNodeId = connectorEnd.endpointNodeId;
      }
      
      if (startNodeId && endNodeId) {
        // Check if connector has a label stored in its name
        const label = connector.name?.startsWith('connector::') 
          ? connector.name.substring('connector::'.length) 
          : null;
        
        if (label) {
          // Store labeled connection
          if (!connectionLabels.has(startNodeId)) {
            connectionLabels.set(startNodeId, new Map());
          }
          const fromFlowId = nodeIdToFlowId.get(startNodeId);
          const toFlowId = nodeIdToFlowId.get(endNodeId);
          if (fromFlowId && toFlowId) {
            connectionLabels.get(startNodeId)!.set(label, toFlowId);
          }
        }
      }
    });
    
    // Second pass: Map connections
    connectorNodes.forEach(connector => {
      const connectorStart = connector.connectorStart;
      const connectorEnd = connector.connectorEnd;
      
      let startNodeId: string | undefined;
      let endNodeId: string | undefined;
      
      if (connectorStart && 'endpointNodeId' in connectorStart) {
        startNodeId = connectorStart.endpointNodeId;
      }
      if (connectorEnd && 'endpointNodeId' in connectorEnd) {
        endNodeId = connectorEnd.endpointNodeId;
      }
      
      if (startNodeId && endNodeId) {
        const fromFlowId = nodeIdToFlowId.get(startNodeId);
        const toFlowId = nodeIdToFlowId.get(endNodeId);
        
        if (fromFlowId && toFlowId) {
          const fromItem = flowItems.get(fromFlowId);
          
          if (fromItem) {
            // Check if this is a labeled connection (decision branch)
            const hasLabels = connectionLabels.has(startNodeId);
            
            if (!hasLabels) {
              // Simple connection
              if (!fromItem.next) {
                fromItem.next = toFlowId;
              } else if (typeof fromItem.next === 'string') {
                // Convert to array for multiple connections
                fromItem.next = [fromItem.next, toFlowId];
              } else if (Array.isArray(fromItem.next)) {
                if (!fromItem.next.includes(toFlowId)) {
                  fromItem.next.push(toFlowId);
                }
              }
            }
          }
        }
      }
    });
    
    // Third pass: Replace arrays with labeled objects where we have labels
    connectionLabels.forEach((labelMap, startNodeId) => {
      const fromFlowId = nodeIdToFlowId.get(startNodeId);
      if (fromFlowId) {
        const fromItem = flowItems.get(fromFlowId);
        if (fromItem && labelMap.size > 0) {
          // Convert to labeled object
          const labeledNext: any = {};
          labelMap.forEach((toId, label) => {
            labeledNext[label] = toId;
          });
          fromItem.next = labeledNext;
        }
      }
    });
    
    // Convert map to array
    flowItems.forEach(item => {
      flowData.push(item);
    });
    
    // Export connector styles if requested
    const connectorStyles: any[] = [];
    if (includeStyles) {
      connectorNodes.forEach(connector => {
        const connectorStart = connector.connectorStart;
        const connectorEnd = connector.connectorEnd;
        
        let startNodeId: string | undefined;
        let endNodeId: string | undefined;
        
        if (connectorStart && 'endpointNodeId' in connectorStart) {
          startNodeId = connectorStart.endpointNodeId;
        }
        if (connectorEnd && 'endpointNodeId' in connectorEnd) {
          endNodeId = connectorEnd.endpointNodeId;
        }
        
        if (startNodeId && endNodeId) {
          const fromFlowId = nodeIdToFlowId.get(startNodeId);
          const toFlowId = nodeIdToFlowId.get(endNodeId);
          
          if (fromFlowId && toFlowId) {
            connectorStyles.push({
              from: fromFlowId,
              to: toFlowId,
              style: {
                strokes: connector.strokes && Array.isArray(connector.strokes) ? connector.strokes.map((stroke: any) => {
                  if (stroke.type === 'SOLID') {
                    return {
                      type: 'SOLID',
                      color: {
                        r: stroke.color.r,
                        g: stroke.color.g,
                        b: stroke.color.b
                      },
                      opacity: stroke.opacity
                    };
                  }
                  return { type: stroke.type };
                }) : [],
                strokeWeight: connector.strokeWeight,
                label: connector.name?.startsWith('connector::') 
                  ? connector.name.substring('connector::'.length) 
                  : null
              }
            });
          }
        }
      });
    }
    
    const exportData: any = {
      flow: flowData,
      metadata: {
        exportedAt: new Date().toISOString(),
        nodeCount: shapeNodes.length,
        connectionCount: connectorNodes.length,
        format: format
      }
    };
    
    // Add connector styles if they were exported
    if (includeStyles && connectorStyles.length > 0) {
      exportData.connectors = connectorStyles;
    }
    
    console.log('Exported diagram data:', JSON.stringify(exportData, null, 2));
    
    figma.ui.postMessage({
      type: 'export-ready',
      format,
      data: exportData
    });
    
  } catch (error: any) {
    console.error('Export error:', error);
    figma.ui.postMessage({
      type: 'error',
      message: `Export failed: ${error.message}`
    });
  }
}

/**
 * Get export preview for the selected format
 */
async function handleGetExportPreview(format: string): Promise<void> {
  console.log('Getting export preview for format:', format);
  
  const selection = figma.currentPage.selection;
  
  if (selection.length === 0) {
    figma.ui.postMessage({
      type: 'export-preview',
      success: false,
      error: 'No diagram selected. Please generate or select a diagram first.'
    });
    return;
  }
  
  try {
    // Extract diagram data from selected nodes (same logic as export)
    const flowData: any[] = [];
    const shapeNodes = selection.filter(node => node.type === 'SHAPE_WITH_TEXT') as ShapeWithTextNode[];
    const connectorNodes = selection.filter(node => node.type === 'CONNECTOR') as ConnectorNode[];
    
    const includeStyles = format === 'json-styled';
    const nodeIdToFlowId = new Map<string, string>();
    const flowItems = new Map<string, any>();
    
    // Extract shape data
    shapeNodes.forEach((shape) => {
      const nameParts = shape.name.split('::');
      
      let id: string;
      let type: string;
      let label: string;
      
      if (nameParts.length === 3) {
        [id, type, label] = nameParts;
      } else {
        id = shape.name || shape.text?.characters || `node_${shape.id}`;
        label = shape.text?.characters || 'Unlabeled';
        
        if (shape.shapeType === 'ROUNDED_RECTANGLE') {
          type = 'start';
        } else if (shape.shapeType === 'DIAMOND') {
          type = 'decision';
        } else {
          type = 'process';
        }
      }
      
      nodeIdToFlowId.set(shape.id, id);
      
      const itemData: any = {
        id,
        label,
        type,
        next: null
      };
      
      if (includeStyles) {
        itemData.style = {
          position: { x: shape.x, y: shape.y },
          size: { width: shape.width, height: shape.height },
          shapeType: typeof shape.shapeType === 'symbol' ? 'SQUARE' : shape.shapeType
        };
      }
      
      flowItems.set(id, itemData);
    });
    
    // Map connections
    const connectionLabels = new Map<string, Map<string, string>>();
    
    connectorNodes.forEach(connector => {
      const connectorStart = connector.connectorStart;
      const connectorEnd = connector.connectorEnd;
      
      let startNodeId: string | undefined;
      let endNodeId: string | undefined;
      
      if (connectorStart && 'endpointNodeId' in connectorStart) {
        startNodeId = connectorStart.endpointNodeId;
      }
      if (connectorEnd && 'endpointNodeId' in connectorEnd) {
        endNodeId = connectorEnd.endpointNodeId;
      }
      
      if (startNodeId && endNodeId) {
        const fromFlowId = nodeIdToFlowId.get(startNodeId);
        const toFlowId = nodeIdToFlowId.get(endNodeId);
        
        if (fromFlowId && toFlowId) {
          const fromItem = flowItems.get(fromFlowId);
          if (fromItem) {
            const label = connector.name?.startsWith('connector::') 
              ? connector.name.substring('connector::'.length) 
              : null;
            
            if (label) {
              if (!connectionLabels.has(startNodeId)) {
                connectionLabels.set(startNodeId, new Map());
              }
              connectionLabels.get(startNodeId)!.set(label, toFlowId);
            } else {
              if (!fromItem.next) {
                fromItem.next = toFlowId;
              } else if (typeof fromItem.next === 'string') {
                fromItem.next = [fromItem.next, toFlowId];
              } else if (Array.isArray(fromItem.next)) {
                fromItem.next.push(toFlowId);
              }
            }
          }
        }
      }
    });
    
    // Apply labeled connections
    connectionLabels.forEach((labelMap, startNodeId) => {
      const fromFlowId = nodeIdToFlowId.get(startNodeId);
      if (fromFlowId) {
        const fromItem = flowItems.get(fromFlowId);
        if (fromItem && labelMap.size > 0) {
          const labeledNext: any = {};
          labelMap.forEach((toId, label) => {
            labeledNext[label] = toId;
          });
          fromItem.next = labeledNext;
        }
      }
    });
    
    flowItems.forEach(item => {
      flowData.push(item);
    });
    
    const exportData: any = {
      flow: flowData,
      metadata: {
        exportedAt: new Date().toISOString(),
        nodeCount: shapeNodes.length,
        connectionCount: connectorNodes.length,
        format: format
      }
    };
    
    // Format the preview based on export type
    let previewText: string;
    
    switch (format) {
      case 'json':
      case 'json-styled':
        previewText = JSON.stringify(exportData, null, 2);
        break;
      
      case 'svg':
        previewText = `<!-- SVG Export Preview -->\n<!-- SVG export will generate vector graphics of the diagram -->\n<!-- Total nodes: ${shapeNodes.length}, Connections: ${connectorNodes.length} -->\n\n<svg width="800" height="600" xmlns="http://www.w3.org/2000/svg">\n  <!-- Diagram will be rendered here -->\n</svg>`;
        break;
      
      case 'png':
        previewText = `PNG Export Preview\n\nThis will export the diagram as a raster image.\n\nDetails:\n- Nodes: ${shapeNodes.length}\n- Connections: ${connectorNodes.length}\n- Format: PNG (bitmap)\n- Export dimensions will match canvas selection`;
        break;
      
      default:
        previewText = JSON.stringify(exportData, null, 2);
    }
    
    figma.ui.postMessage({
      type: 'export-preview',
      success: true,
      format,
      data: previewText
    });
    
  } catch (error: any) {
    console.error('Export preview error:', error);
    figma.ui.postMessage({
      type: 'export-preview',
      success: false,
      error: error.message
    });
  }
}

async function handleSaveTemplate(template: any): Promise<void> {
  // TODO: Save template to storage
  // Will implement in Week 2 Day 3-4
  console.log('Saving template:', template.name);
  
  figma.ui.postMessage({
    type: 'template-saved',
    templateId: template.id
  });
}

// ============================================================================
// AI Integration Handler Functions
// ============================================================================

/**
 * Handle AI file parsing
 */
async function handleAIParseFile(fileName: string, fileData: number[]): Promise<void> {
  debugLog('AI: Parsing file: ' + fileName);
  
  try {
    // Convert array back to Uint8Array
    const uint8Array = new Uint8Array(fileData);
    
    figma.ui.postMessage({ type: 'progress-detail', detail: 'Reading document...' });
    
    // Create file-like object (File API not available in FigJam sandbox)
    const blob = new Blob([uint8Array]);
    const fileObj = {
      ...blob,
      name: fileName,
      size: blob.size,
      type: blob.type,
      arrayBuffer: () => blob.arrayBuffer(),
      text: () => blob.text(),
      slice: (start?: number, end?: number) => blob.slice(start, end)
    } as File;
    
    // Parse document
    figma.ui.postMessage({ type: 'progress-detail', detail: 'Parsing document content...' });
    const parserService = new DocumentParserService();
    const parsedDoc = await parserService.parseFile(fileObj);
    
    debugLog(`AI: Parsed ${parsedDoc.type} file, content length: ${parsedDoc.content.length}`);
    debugLog('AI: First 500 chars:', parsedDoc.content.substring(0, 500));
    
    // Load AI config
    figma.ui.postMessage({ type: 'progress-detail', detail: 'Loading AI configuration...' });
    const configLoader = new ConfigLoaderService();
    const appConfig = await configLoader.loadConfig();
    
    // Initialize appropriate AI service based on provider
    let aiService: any;
    if (appConfig.provider === 'gemini' && appConfig.gemini) {
      const { GeminiAIService } = await import('./services/GeminiAIService');
      aiService = new GeminiAIService(appConfig.gemini, debugLog);
      debugLog('AI: Using Gemini API');
      figma.ui.postMessage({ type: 'progress-detail', detail: 'Connecting to Gemini AI...' });
    } else if (appConfig.provider === 'qwen' && appConfig.qwen) {
      aiService = new QwenAIService(appConfig.qwen);
      debugLog('AI: Using Qwen API');
      figma.ui.postMessage({ type: 'progress-detail', detail: 'Connecting to Qwen AI...' });
    } else {
      throw new Error(`No valid AI provider configured. Current provider: ${appConfig.provider}`);
    }
    
    // Analyze document to detect diagrams
    figma.ui.postMessage({ type: 'progress-detail', detail: `Analyzing ${Math.round(parsedDoc.content.length / 1000)}KB of content...` });
    
    // Check if content is already a valid flowchart JSON
    let detections: any[] = [];
    try {
      const parsed = JSON.parse(parsedDoc.content);
      
      // If it's already a valid diagram structure, treat it as a single diagram
      if (parsed.flow && Array.isArray(parsed.flow)) {
        console.log('📊 Content is already a flowchart JSON with flow array - treating as single diagram');
        detections = [{
          id: 'uploaded-flow-1',
          type: 'user-flow',
          title: parsed.title || parsed.metadata?.title || 'Uploaded Flow Diagram',
          description: parsed.description || `Flowchart with ${parsed.flow.length} nodes`,
          confidence: 1.0
        }];
      } else if (parsed.data?.userFlow || parsed.data?.taskFlow || parsed.data?.phases || parsed.data?.swimlanes) {
        console.log('📊 Content is already a structured diagram JSON - treating as single diagram');
        const type = parsed.type || (parsed.data.userFlow ? 'user-flow' : parsed.data.taskFlow ? 'task-flow' : parsed.data.phases ? 'customer-journey' : 'service-blueprint');
        detections = [{
          id: 'uploaded-diagram-1',
          type: type,
          title: parsed.title || 'Uploaded Diagram',
          description: parsed.description || 'Structured diagram data',
          confidence: 1.0
        }];
      } else {
        // Not a pre-structured diagram, use AI to analyze
        console.log('📝 Content is not pre-structured JSON - using AI to detect diagrams');
        detections = await aiService.analyzeDocument(parsedDoc.content);
      }
    } catch (e) {
      // Not valid JSON, use AI to analyze
      console.log('📝 Content is not JSON - using AI to detect diagrams');
      detections = await aiService.analyzeDocument(parsedDoc.content);
    }
    
    debugLog(`AI: Detected ${detections.length} diagrams`, detections);
    
    // Send results back to UI
    figma.ui.postMessage({
      type: 'ai-diagrams-detected',
      success: true,
      diagrams: detections,
      documentContent: parsedDoc.content,
      content: parsedDoc.content
    });
    
  } catch (error: any) {
    console.error('AI file parsing error:', error);
    figma.ui.postMessage({
      type: 'error',
      message: `Failed to parse document: ${error.message}`
    });
  }
}

/**
 * Get AI prompt template for diagram type
 */
async function handleAIGetPrompt(diagramType: string): Promise<void> {
  console.log('AI: Getting prompt for diagram type:', diagramType);
  
  try {
    // Load config and create service
    const configLoader = new ConfigLoaderService();
    const appConfig = await configLoader.loadConfig();
    
    // Initialize appropriate AI service
    let aiService: any;
    if (appConfig.provider === 'gemini' && appConfig.gemini) {
      const { GeminiAIService } = await import('./services/GeminiAIService');
      aiService = new GeminiAIService(appConfig.gemini);
    } else if (appConfig.provider === 'qwen' && appConfig.qwen) {
      aiService = new QwenAIService(appConfig.qwen);
    } else {
      throw new Error('No valid AI provider configured');
    }
    
    // Get prompt template (Qwen has this method, Gemini uses it internally)
    const template = aiService.getPromptTemplate ? aiService.getPromptTemplate(diagramType) : null;
    
    if (!template) {
      throw new Error(`No prompt template found for type: ${diagramType}`);
    }
    
    // Combine system and user prompts
    const fullPrompt = `${template.systemPrompt}\n\n${template.userPrompt}`;
    
    figma.ui.postMessage({
      type: 'ai-prompt-loaded',
      diagramType: diagramType,
      prompt: fullPrompt
    });
    
  } catch (error: any) {
    console.error('AI prompt loading error:', error);
    figma.ui.postMessage({
      type: 'error',
      message: `Failed to load prompt: ${error.message}`
    });
  }
}

/**
 * Phase 1 of Creative Mode: Analyze content and choose diagram type
 */
async function handleCreativeModeAnalyze(documentContent: string): Promise<void> {
  console.log('🎨 CREATIVE MODE PHASE 1: Starting type analysis', {
    contentLength: documentContent?.length
  });

  try {
    // Load config and create service
    const configLoader = new ConfigLoaderService();
    const appConfig = await configLoader.loadConfig();

    // Initialize AI service
    let aiService: any;
    if (appConfig.provider === 'gemini' && appConfig.gemini) {
      const { GeminiAIService } = await import('./services/GeminiAIService');
      aiService = new GeminiAIService(appConfig.gemini, debugLog);
    } else if (appConfig.provider === 'qwen' && appConfig.qwen) {
      aiService = new QwenAIService(appConfig.qwen);
    } else {
      throw new Error('No valid AI provider configured');
    }

    // Phase 1: Choose diagram type
    console.log('🔍 CREATIVE MODE PHASE 1: Calling AI to choose type...');
    const typeSelection = await aiService.chooseCreativeDiagramType(documentContent);
    console.log('✅ CREATIVE MODE PHASE 1: Type chosen', typeSelection);

    // Send result to UI
    figma.ui.postMessage({
      type: 'creative-type-selected',
      success: true,
      chosenType: typeSelection.chosenType,
      reasoning: typeSelection.reasoning,
      confidence: typeSelection.confidence
    });

  } catch (error: any) {
    console.error('❌ CREATIVE MODE PHASE 1: Error', error);
    figma.ui.postMessage({
      type: 'creative-type-selected',
      success: false,
      error: `Failed to analyze content: ${error.message}`
    });
  }
}

/**
 * Extract diagram using AI
 */
async function handleAIExtractDiagram(
  documentContent: string,
  diagramType: string,
  customPrompt: string,
  diagramId: string,
  layoutDirection?: string
): Promise<void> {
  console.log('🚀 AI EXTRACT: Starting diagram extraction', { 
    type: diagramType, 
    id: diagramId, 
    contentLength: documentContent?.length,
    hasCustomPrompt: !!customPrompt,
    customPromptLength: customPrompt?.length,
    layoutDirection: layoutDirection || 'default'
  });
  debugLog('AI: Extracting diagram', { type: diagramType, id: diagramId, contentLength: documentContent?.length });
  
  try {
    // Load config and create service
    console.log('📦 AI EXTRACT: Loading config...');
    const configLoader = new ConfigLoaderService();
    const appConfig = await configLoader.loadConfig();
    console.log('✅ AI EXTRACT: Config loaded', { provider: appConfig.provider });
    
    // Initialize appropriate AI service
    console.log('🤖 AI EXTRACT: Initializing AI service...');
    let aiService: any;
    if (appConfig.provider === 'gemini' && appConfig.gemini) {
      const { GeminiAIService } = await import('./services/GeminiAIService');
      aiService = new GeminiAIService(appConfig.gemini, debugLog);
      console.log('✅ AI EXTRACT: Gemini service initialized');
    } else if (appConfig.provider === 'qwen' && appConfig.qwen) {
      aiService = new QwenAIService(appConfig.qwen);
      console.log('✅ AI EXTRACT: Qwen service initialized');
    } else {
      throw new Error('No valid AI provider configured');
    }
    
    // Always use AI extraction for intelligent restructuring
    // The AI will preserve nodes but fix broken connections and logical flow
    console.log('🔄 AI EXTRACT: Calling extractDiagram on AI service for intelligent restructuring...');
    const startTime = Date.now();
    debugLog('AI: Calling extractDiagram on AI service...');
    const diagramData = await aiService.extractDiagram(
      documentContent,
      diagramType,
      customPrompt || undefined,
      diagramId  // Pass diagram ID so AI can focus on specific diagram when multiple exist
    );
    const duration = Date.now() - startTime;
    console.log(`✅ AI EXTRACT: Successfully extracted diagram in ${duration}ms`, { type: diagramData.type });
    
    debugLog('AI: Successfully extracted diagram', { type: diagramData.type });
    
    // Check if AI returned an error (e.g., Task Flow validation failure)
    if (diagramData.type === 'error') {
      console.warn('⚠️ AI EXTRACT: Validation error', diagramData);
      figma.ui.postMessage({
        type: 'ai-diagram-extracted',
        success: false,
        error: diagramData.message || 'Diagram validation failed',
        suggestedType: diagramData.suggestedType
      });
      return;
    }
    
    // Send extracted data back to UI
    console.log('📤 AI EXTRACT: Sending diagram data to UI...');
    figma.ui.postMessage({
      type: 'ai-diagram-extracted',
      success: true,
      diagramData: diagramData,
      diagramId: diagramId,
      layoutDirection: layoutDirection
    });
    console.log('✅ AI EXTRACT: Complete!');
    
  } catch (error: any) {
    console.error('❌ AI EXTRACT: Error occurred', error);
    debugLog('AI extraction error', error);
    console.error('AI extraction error:', error);
    figma.ui.postMessage({
      type: 'ai-diagram-extracted',
      success: false,
      error: `Failed to extract diagram: ${error.message}`
    });
  }
}

/**
 * Handle combining multiple flows and converting to a target diagram type
 */
async function handleCombineAndConvertFlows(
  flows: Array<{title: string; type: string; data: any}>,
  targetType: string,
  customPrompt: string
): Promise<void> {
  console.log('🔀 COMBINE & CONVERT: Starting', { 
    flowCount: flows.length, 
    targetType,
    flowTypes: flows.map(f => f.type)
  });
  
  try {
    // Build combined context from all flows
    const flowsDescription = flows.map((flow, index) => {
      const flowData = JSON.stringify(flow.data, null, 2);
      return `=== FLOW ${index + 1}: ${flow.title} ===
Type: ${flow.type}
Data:
${flowData}`;
    }).join('\n\n');
    
    // For creative mode, don't constrain the diagram type - let AI choose
    const isCreativeMode = targetType === 'creative-mode';
    const actualDiagramType = targetType === 'creative-mode' ? 'creative-mode' : targetType;
    
    // Build the custom prompt with flows data and user instructions
    // Don't use {DOCUMENT_CONTENT} placeholder - include flows directly
    const combinedCustomPrompt = `${customPrompt || 'Combine the following flows into a single cohesive diagram.'}

FLOWS TO COMBINE AND CONVERT:
${flowsDescription}

${isCreativeMode ? 
  `CRITICAL INSTRUCTIONS FOR CREATIVE MODE:
1. Analyze the content and choose the MOST APPROPRIATE diagram type
2. You can choose from: customer-journey, service-blueprint, experience-map, task-flow, site-map, or user-flow
3. For journey/experience content, use SWIMLANE formats (customer-journey, service-blueprint, or experience-map)
4. For linear task steps, use task-flow or user-flow
5. For site structure, use site-map
6. Include a "type" field with your chosen diagram type
7. Follow the EXACT JSON structure for that diagram type
8. For swimlane diagrams, use "phases" array structure with proper swimlane rows` : 
  `IMPORTANT: Return the combined diagram in the exact JSON format specified for ${targetType} diagrams.
Combine all the flows above into a single comprehensive ${targetType} diagram.
Merge similar steps, maintain logical flow, and ensure all important information is preserved.`}

Note: The template JSON schema will be appended automatically to ensure proper format.`;
    
    console.log('📝 COMBINE & CONVERT: Built combined prompt', { 
      promptLength: combinedCustomPrompt.length,
      flowsCount: flows.length,
      isCreativeMode
    });
    
    // Load config and create service
    console.log('📦 COMBINE & CONVERT: Loading config...');
    const configLoader = new ConfigLoaderService();
    const appConfig = await configLoader.loadConfig();
    console.log('✅ COMBINE & CONVERT: Config loaded');
    
    // Initialize AI service
    console.log('🤖 COMBINE & CONVERT: Initializing AI service...');
    let aiService: any;
    if (appConfig.provider === 'gemini' && appConfig.gemini) {
      const { GeminiAIService } = await import('./services/GeminiAIService');
      aiService = new GeminiAIService(appConfig.gemini, debugLog);
      console.log('✅ COMBINE & CONVERT: Gemini service initialized');
    } else if (appConfig.provider === 'qwen' && appConfig.qwen) {
      aiService = new QwenAIService(appConfig.qwen);
      console.log('✅ COMBINE & CONVERT: Qwen service initialized');
    } else {
      throw new Error('No valid AI provider configured');
    }
    
    // Extract combined diagram
    // Pass empty string as documentContent since flows are in customPrompt
    // BUT we need to handle this specially - don't use {DOCUMENT_CONTENT} placeholder
    console.log('🔄 COMBINE & CONVERT: Calling extractDiagram...');
    const startTime = Date.now();
    const diagramData = await aiService.extractDiagram(
      'FLOWS_ALREADY_IN_PROMPT', // Special marker to indicate content is in custom prompt
      actualDiagramType,
      combinedCustomPrompt  // This contains flows data + instructions
    );
    const duration = Date.now() - startTime;
    console.log(`✅ COMBINE & CONVERT: Successfully combined in ${duration}ms`);
    
    if (isCreativeMode) {
      console.log('🎨 CREATIVE MODE: AI chose diagram type:', diagramData.type);
    }
    
    // Send result back to UI
    figma.ui.postMessage({
      type: 'ai-diagram-extracted',
      success: true,
      diagramData: diagramData,
      diagramId: 'combined-flow'
    });
    console.log('✅ COMBINE & CONVERT: Complete!');
    
  } catch (error: any) {
    console.error('❌ COMBINE & CONVERT: Error occurred', error);
    figma.ui.postMessage({
      type: 'ai-diagram-extracted',
      success: false,
      error: `Failed to combine flows: ${error.message}`
    });
  }
}

/**
 * Handle analytics tracking
 */
async function handleTrackAnalytics(
  sessionId: string,
  eventName: string,
  eventCategory: string,
  properties: Record<string, any>
): Promise<void> {
  try {
    // Track the event using the analytics service
    analyticsService.trackEvent(eventName, eventCategory, properties);
    console.log(`📊 Analytics tracked: ${eventName} (${eventCategory})`);
  } catch (error: any) {
    console.error('Analytics tracking failed:', error);
    // Fail silently - analytics should never break the plugin
  }
}

// Initialize plugin
init().catch((error) => {
  console.error('Plugin initialization failed:', error);
  figma.closePlugin('Plugin failed to initialize');
});
