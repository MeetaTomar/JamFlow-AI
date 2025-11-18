/**
 * CLEAN UI JavaScript - Figma Plugin
 * Follows Figma plugin best practices
 */

console.log('🚀 ui.js loaded');

// State management
let currentTemplateName = ''; // Store the currently loaded template name

// AI Extract tab state
let aiUploadedFile = null;
let aiDocumentContent = '';
let aiDetectedDiagrams = [];
let aiSelectedDiagram = null;
let isCombiningFlows = false; // Flag to prevent auto-generation during combine operation

// Debug drawer state
let debugDrawerOpen = false;

// Global element references (populated in init)
let els = {};

// Debug logger
function log(msg, data) {
  const time = new Date().toLocaleTimeString();
  const text = `[${time}] ${msg}`;
  console.log(text, data || '');
  
  const panel = document.getElementById('debug-log');
  if (panel) {
    const div = document.createElement('div');
    if (msg.includes('💥')) div.className = 'debug-error';
    else if (msg.includes('✅')) div.className = 'debug-success';
    else if (msg.includes('⚠️')) div.className = 'debug-warning';
    div.textContent = text + (data ? ' ' + JSON.stringify(data).slice(0, 100) : '');
    panel.appendChild(div);
    panel.scrollTop = panel.scrollHeight;
  }
}

// Lightweight syntax highlighter for JSON, SVG, and other formats
function highlightCode(code, format) {
  if (!code) return '';
  
  // Escape HTML
  let escaped = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  
  // Determine language based on format
  if (format === 'json' || format === 'json-styled') {
    // JSON highlighting
    return escaped.replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
      function (match) {
        let cls = 'hljs-number';
        if (/^"/.test(match)) {
          cls = /:$/.test(match) ? 'hljs-attr' : 'hljs-string';
        } else if (/true|false/.test(match)) {
          cls = 'hljs-literal';
        } else if (/null/.test(match)) {
          cls = 'hljs-literal';
        }
        return '<span class="' + cls + '">' + match + '</span>';
      }
    );
  } else if (format === 'svg') {
    // SVG/XML highlighting
    return escaped.replace(
      /(&lt;\/?[\w-]+)|(&gt;)|([\w-]+)=|("[\s\S]*?")/g,
      function (match) {
        if (/^&lt;/.test(match)) return '<span class="hljs-tag">' + match + '</span>';
        if (/^&gt;/.test(match)) return '<span class="hljs-tag">' + match + '</span>';
        if (/=$/.test(match)) return '<span class="hljs-attr">' + match + '</span>';
        if (/^"/.test(match)) return '<span class="hljs-string">' + match + '</span>';
        return match;
      }
    );
  }
  
  return escaped;
}

// Debug drawer toggle
function toggleDebugDrawer() {
  debugDrawerOpen = !debugDrawerOpen;
  const drawer = document.getElementById('debug-drawer');
  
  if (drawer) {
    if (debugDrawerOpen) {
      drawer.classList.add('open');
      log('🔧 Debug drawer opened');
    } else {
      drawer.classList.remove('open');
      log('🔧 Debug drawer closed');
    }
  }
}

// Initialize
function init() {
  log('🎯 Initializing plugin UI');
  
  // Get all elements (assign to global els)
  els = {
    // Paste tab
    clearBtn: document.getElementById('clear-btn'),
    validateBtn: document.getElementById('validate-btn'),
    generateBtn: document.getElementById('generate-btn'),
    jsonInput: document.getElementById('json-input'),
    
    // Upload tab
    fileInput: document.getElementById('file-input'),
    uploadClearBtn: document.getElementById('upload-clear-btn'),
    uploadValidateBtn: document.getElementById('upload-validate-btn'),
    uploadGenerateBtn: document.getElementById('upload-generate-btn'),
    fileInfo: document.getElementById('file-info'),
    fileName: document.getElementById('file-name'),
    fileSize: document.getElementById('file-size'),
    
    // Export tab
    exportBtn: document.getElementById('exportBtn'),
    exportFormat: document.getElementById('exportFormat'),
    exportPreview: document.getElementById('exportPreview'),
    exportPreviewCode: document.getElementById('exportPreviewCode'),
    copyPreviewBtn: document.getElementById('copyPreviewBtn'),
    
    // AI Extract tab
    aiFileUpload: document.getElementById('ai-file-upload'),
    aiUploadBtn: document.getElementById('ai-upload-btn'),
    aiFileInfo: document.getElementById('ai-file-info'),
    aiFileName: document.getElementById('ai-file-name'),
    aiFileSize: document.getElementById('ai-file-size'),
    aiFileType: document.getElementById('ai-file-type'),
    aiAnalyzeBtn: document.getElementById('ai-analyze-btn'),
    aiDiagramsContainer: document.getElementById('ai-diagrams-container'),
    aiDiagramsList: document.getElementById('ai-diagrams-list'),
    aiGenerationSection: document.getElementById('ai-generation-section'),
    aiSelectedDiagramName: document.getElementById('ai-selected-diagram-name'),
    aiDiagramType: document.getElementById('ai-diagram-type'),
    aiBackBtn: document.getElementById('ai-back-btn'),
    aiGenerateBtn: document.getElementById('ai-generate-btn'),
    combineAllFlowsBtn: document.getElementById('combine-all-flows-btn'),
    
    // Debug drawer
    debugToggleBtn: document.getElementById('debugToggleBtn'),
    debugCloseBtn: document.getElementById('debug-close-btn'),
    minimizeBtn: document.getElementById('minimizeBtn'),
    
    // Progress cancel
    cancelProgressBtn: document.getElementById('cancel-progress-btn')
  };
  
  // Cancel progress handler
  if (els.cancelProgressBtn) {
    els.cancelProgressBtn.addEventListener('click', () => {
      log('❌ User cancelled operation');
      hideProgress();
      showSnackbar('Operation cancelled', 'info');
    });
    log('✅ Cancel progress button initialized');
  }
  
  // Debug drawer handlers
  if (els.debugToggleBtn) {
    els.debugToggleBtn.addEventListener('click', toggleDebugDrawer);
    log('✅ Debug toggle button initialized');
  }
  
  if (els.debugCloseBtn) {
    els.debugCloseBtn.addEventListener('click', toggleDebugDrawer);
    log('✅ Debug close button initialized');
  }

  // Minimize button handler
  if (els.minimizeBtn) {
    els.minimizeBtn.addEventListener('click', () => {
      const app = document.getElementById('app');
      const icon = els.minimizeBtn.querySelector('use');
      if (app.classList.toggle('minimized')) {
        // Calculate height based on minimized nav items
        const navItems = document.querySelectorAll('.minimized-nav-item');
        const itemHeight = 80;
        const minimizedHeight = navItems.length * itemHeight + 40;
        
        icon.setAttribute('href', '#icon-minimize');
        sendMessage('resize-window', { width: 100, height: minimizedHeight });
        log(`📦 Plugin minimized to 100x${minimizedHeight}px`);
      } else {
        icon.setAttribute('href', '#icon-minimize');
        sendMessage('resize-window', { width: 1000, height: 900 });
        log('📖 Plugin expanded');
      }
    });
    log('✅ Minimize button initialized');
  }
  
  // Check elements exist
  Object.keys(els).forEach(key => {
    if (!els[key]) {
      log(`💥 MISSING ELEMENT: ${key}`);
    } else {
      log(`✅ Found: ${key}`);
    }
  });
  
  // Store uploaded file content
  let uploadedJSON = null;
  
  // Paste tab - Clear button
  if (els.clearBtn) {
    els.clearBtn.onclick = () => {
      log('🗑️ Clear clicked');
      els.jsonInput.value = '';
      hide('validation-status');
      hide('parse-results');
    };
  }
  
  // Paste tab - Validate button
  if (els.validateBtn) {
    els.validateBtn.onclick = () => {
      log('✔️ Validate clicked');
      validateJSON(els.jsonInput);
    };
  }
  
  // Paste tab - Generate button
  if (els.generateBtn) {
    els.generateBtn.onclick = () => {
      log('⚡ Generate clicked');
      generateDiagram(els.jsonInput);
    };
  }
  
  // Upload tab - File input
  if (els.fileInput) {
    els.fileInput.onchange = (e) => {
      log('� File selected');
      const file = e.target.files[0];
      if (file) {
        // Show file info
        if (els.fileName) els.fileName.textContent = file.name;
        if (els.fileSize) els.fileSize.textContent = (file.size / 1024).toFixed(2) + ' KB';
        show('file-info');
        
        const reader = new FileReader();
        reader.onload = (ev) => {
          uploadedJSON = ev.target.result;
          log('✅ File loaded: ' + file.name);
          show('upload-validation-status', 'success', 'File loaded successfully');
        };
        reader.onerror = () => {
          log('💥 File read error');
          show('upload-validation-status', 'error', 'Failed to read file');
        };
        reader.readAsText(file);
      }
    };
  }
  
  // Upload tab - Clear button
  if (els.uploadClearBtn) {
    els.uploadClearBtn.onclick = () => {
      log('�️ Upload Clear clicked');
      if (els.fileInput) els.fileInput.value = '';
      uploadedJSON = null;
      hide('file-info');
      hide('upload-validation-status');
      hide('upload-parse-results');
    };
  }
  
  // Upload tab - Validate button
  if (els.uploadValidateBtn) {
    els.uploadValidateBtn.onclick = () => {
      log('✔️ Upload Validate clicked');
      if (!uploadedJSON) {
        show('upload-validation-status', 'error', 'Please upload a file first');
        return;
      }
      validateUploadedJSON(uploadedJSON);
    };
  }
  
  // Upload tab - Generate button
  if (els.uploadGenerateBtn) {
    els.uploadGenerateBtn.onclick = () => {
      log('⚡ Upload Generate clicked');
      if (!uploadedJSON) {
        show('upload-validation-status', 'error', 'Please upload a file first');
        return;
      }
      generateDiagramFromText(uploadedJSON);
    };
  }
  
  // Export tab - Export button
  if (els.exportBtn) {
    els.exportBtn.onclick = () => {
      log('💾 Export clicked');
      const formatSelect = document.getElementById('exportFormat');
      const format = formatSelect ? formatSelect.value : 'json';
      log('📤 Export format: ' + format);
      sendMessage('export-diagram', { format });
    };
  }
  
  // Export tab - Format change for preview
  if (els.exportFormat) {
    els.exportFormat.onchange = () => {
      const format = els.exportFormat.value;
      if (format && format !== '') {
        log('📄 Export format changed: ' + format);
        sendMessage('get-export-preview', { format });
      } else {
        log('📄 Format selector reset to default');
      }
    };
  }
  
  // Export tab - Copy preview button
  if (els.copyPreviewBtn) {
    els.copyPreviewBtn.onclick = () => {
      if (els.exportPreviewCode && els.exportPreviewCode.textContent) {
        try {
          const text = els.exportPreviewCode.textContent;
          
          // Try modern clipboard API first
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text)
              .then(() => {
                log('✅ Copied via clipboard API');
                showSnackbar('Copied to clipboard!', 'success');
              })
              .catch(() => {
                // Fallback: create temporary textarea for execCommand
                const textarea = document.createElement('textarea');
                textarea.value = text;
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
                log('✅ Copied via execCommand');
                showSnackbar('Copied to clipboard!', 'success');
              });
          } else {
            // Fallback: create temporary textarea for execCommand
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            log('✅ Copied via execCommand');
            showSnackbar('Copied to clipboard!', 'success');
          }
        } catch (err) {
          log('💥 Copy failed: ' + err.message);
          showSnackbar('Failed to copy', 'error');
        }
      } else {
        showSnackbar('Nothing to copy', 'info');
      }
    };
  }
  
  // AI Extract tab - Upload button
  if (els.aiUploadBtn) {
    els.aiUploadBtn.onclick = () => {
      log('🤖 AI Upload clicked');
      els.aiFileUpload.click();
    };
  }
  
  // AI Extract tab - File upload
  if (els.aiFileUpload) {
    els.aiFileUpload.onchange = async (e) => {
      const file = e.target.files[0];
      if (file) {
        log('🤖 AI File selected: ' + file.name);
        aiUploadedFile = file;
        
        // Show file info
        if (els.aiFileName) els.aiFileName.textContent = file.name;
        if (els.aiFileSize) els.aiFileSize.textContent = (file.size / 1024).toFixed(2) + ' KB';
        if (els.aiFileType) els.aiFileType.textContent = file.name.split('.').pop().toUpperCase();
        if (els.aiFileInfo) els.aiFileInfo.classList.remove('hidden');
        
        // Hide previous results
        if (els.aiDiagramsContainer) els.aiDiagramsContainer.classList.add('hidden');
        if (els.aiGenerationSection) els.aiGenerationSection.classList.add('hidden');
        
        // Automatically start analysis
        log('🔍 Auto-analyzing document...');
        showProgress('Analyzing document with AI...');
        
        try {
          const arrayBuffer = await file.arrayBuffer();
          const uint8Array = new Uint8Array(arrayBuffer);
          
          sendMessage('ai-parse-file', {
            fileName: file.name,
            fileData: Array.from(uint8Array)
          });
        } catch (error) {
          log('💥 Error reading file: ' + error.message);
          hideProgress();
          showSnackbar(`Error reading file: ${error.message}`, 'error');
        }
      }
    };
  }
  
  // AI Extract tab - Diagram type change
  if (els.aiDiagramType) {
    els.aiDiagramType.onchange = () => {
      if (aiSelectedDiagram) {
        const diagramType = els.aiDiagramType.value;
        log('🔄 Diagram type changed to: ' + diagramType);
        sendMessage('ai-get-prompt', { diagramType });
      }
    };
  }
  
  // AI Extract tab - Back button
  if (els.aiBackBtn) {
    els.aiBackBtn.onclick = () => {
      log('← Back to diagrams list');
      if (els.aiGenerationSection) els.aiGenerationSection.classList.add('hidden');
      if (els.aiDiagramsContainer) els.aiDiagramsContainer.classList.remove('hidden');
      aiSelectedDiagram = null;
    };
  }
  
  // AI Extract tab - Generate button
  if (els.aiGenerateBtn) {
    els.aiGenerateBtn.onclick = async () => {
      if (!aiSelectedDiagram || !aiDocumentContent) {
        log('💥 No diagram selected or document content missing');
        return;
      }
      
      const diagramType = els.aiDiagramType.value;
      
      // Get layout direction for flow diagrams
      const layoutDirectionSelect = document.getElementById('layout-direction');
      const layoutDirection = layoutDirectionSelect ? layoutDirectionSelect.value : 'horizontal';
      
      log('✨ Generating diagram: ' + aiSelectedDiagram.title);
      log(`🎨 Layout direction: ${layoutDirection}`);
      
      // Check if Creative Mode selected
      if (diagramType === 'creative-mode') {
        log('🎨 CREATIVE MODE: Starting two-phase generation');
        await generateCreativeModeDiagram(aiSelectedDiagram, aiDocumentContent, layoutDirection);
      } else {
        // Standard single-phase extraction
        showProgress('Extracting diagram with AI...');
        
        // Get type-specific guidance
        const typeGuidance = getTypeSpecificGuidance(diagramType, aiSelectedDiagram.title);
        
        // Build focused extraction prompt with type guidance
        const focusPrompt = `CRITICAL: Extract ONLY the diagram titled "${aiSelectedDiagram.title}".
Description: "${aiSelectedDiagram.description}"

TARGET FORMAT: ${diagramType}
${typeGuidance}

DOCUMENT CONTENT:
{DOCUMENT_CONTENT}

INSTRUCTIONS:
1. Focus ONLY on content related to "${aiSelectedDiagram.title}"
2. Ignore all other diagrams, flows, or sections in the document
3. Extract in ${diagramType} format with proper JSON structure
4. Follow the exact schema for ${diagramType} diagrams`;
        
        sendMessage('ai-extract-diagram', {
          content: aiDocumentContent,
          diagramType: diagramType,
          customPrompt: focusPrompt,
          diagramId: aiSelectedDiagram.id,
          layoutDirection: layoutDirection,
          diagramTitle: aiSelectedDiagram.title,
          diagramDescription: aiSelectedDiagram.description
        });
      }
    };
  }
  
  // Tab switching
  if (els.tabs) {
    els.tabs.forEach(tab => {
      tab.onclick = () => {
        const name = tab.dataset.tab;
        log(`📑 Tab: ${name}`);
        switchTab(name);
      };
    });
  }
  
  // Combine all flows button
  if (els.combineAllFlowsBtn) {
    els.combineAllFlowsBtn.addEventListener('click', combineAllUserFlows);
    log('✅ Combine all flows button initialized');
  }
  
  // Combine & Convert section event listeners
  const combinePromptToggle = document.getElementById('combine-prompt-toggle');
  const combineCancelBtn = document.getElementById('combine-cancel-btn');
  const combineGenerateBtn = document.getElementById('combine-generate-btn');
  
  if (combinePromptToggle) {
    combinePromptToggle.addEventListener('click', toggleCombinePromptAccordion);
    log('✅ Combine prompt toggle initialized');
  }
  
  if (combineCancelBtn) {
    combineCancelBtn.addEventListener('click', cancelCombineConvert);
    log('✅ Combine cancel button initialized');
  }
  
  if (combineGenerateBtn) {
    combineGenerateBtn.addEventListener('click', generateCombinedDiagram);
    log('✅ Combine generate button initialized');
  }
  
  // Diagram type selector options
  document.querySelectorAll('.diagram-type-option').forEach(option => {
    option.addEventListener('click', (e) => {
      // Don't trigger if clicking on the select or its options
      if (e.target.tagName === 'SELECT' || e.target.tagName === 'OPTION' || 
          e.target.closest('select') || e.target.id === 'combine-layout-direction-container') {
        return;
      }
      selectCombineDiagramType(option.dataset.type);
    });
  });
  log('✅ Diagram type options initialized');
  
  // AI diagram type change handler - show/hide layout direction
  if (els.aiDiagramType) {
    els.aiDiagramType.addEventListener('change', () => {
      const selectedType = els.aiDiagramType.value;
      const layoutContainer = document.getElementById('layout-direction-container');
      
      // Show layout direction only for flow diagrams
      const flowTypes = ['user-flow', 'task-flow', 'site-map'];
      if (layoutContainer) {
        if (flowTypes.includes(selectedType)) {
          layoutContainer.classList.remove('hidden');
        } else {
          layoutContainer.classList.add('hidden');
        }
      }
    });
    log('✅ AI diagram type change handler initialized');
  }
  
  log('✅ All event listeners attached');
  sendMessage('get-templates', {});
}

// Validate JSON
function validateJSON(input) {
  const json = input.value.trim();
  if (!json) {
    show('validation-status', 'error', 'Enter JSON first');
    return;
  }
  
  try {
    const parsed = JSON.parse(json);
    log('✅ Valid JSON');
    sendMessage('parse-json', { json: parsed });
    show('validation-status', 'success', '✓ Valid JSON');
    
    // Track validation success
    if (window.Analytics) {
      window.Analytics.trackFeatureUsage('json_validation', { source: 'paste', success: true });
    }
  } catch (e) {
    log('💥 Invalid JSON: ' + e.message);
    show('validation-status', 'error', 'Invalid JSON: ' + e.message);
    
    // Track validation failure
    if (window.Analytics) {
      window.Analytics.trackError('json_validation_failed', { source: 'paste', error: e.message });
    }
  }
}

// Generate diagram
function generateDiagram(input) {
  const json = input.value.trim();
  log(`📝 Raw JSON length: ${json.length} chars`);
  
  if (!json) {
    log('⚠️ No JSON to generate');
    return;
  }
  
  try {
    const parsed = JSON.parse(json);
    log(`✅ Parsed JSON type: ${typeof parsed}`);
    log(`📋 Parsed JSON keys: ${Object.keys(parsed).join(', ')}`);
    log(`📊 Sending parsed data: ${JSON.stringify(parsed).substring(0, 100)}...`);
    
    sendMessage('generate-diagram', { input: parsed, templateName: currentTemplateName });
    
    // Track diagram generation
    if (window.Analytics) {
      window.Analytics.trackDiagramGeneration(
        parsed.type || 'unknown',
        'paste',
        { templateName: currentTemplateName, jsonLength: json.length }
      );
    }
  } catch (e) {
    log('❌ Invalid JSON: ' + e.message);
    show('validation-status', 'error', 'Invalid JSON');
  }
}

// Validate uploaded JSON
function validateUploadedJSON(jsonText) {
  if (!jsonText) {
    show('upload-validation-status', 'error', 'No file loaded');
    return;
  }
  
  try {
    const parsed = JSON.parse(jsonText);
    log('✅ Valid JSON from file');
    sendMessage('parse-json', { json: parsed });
    show('upload-validation-status', 'success', '✓ Valid JSON');
  } catch (e) {
    log('💥 Invalid JSON: ' + e.message);
    show('upload-validation-status', 'error', 'Invalid JSON: ' + e.message);
  }
}

// Generate diagram from uploaded file
function generateDiagramFromText(jsonText) {
  log(`📝 Uploaded JSON length: ${jsonText.length} chars`);
  
  if (!jsonText) {
    log('⚠️ No JSON to generate');
    show('upload-validation-status', 'error', 'No file loaded');
    return;
  }
  
  try {
    const parsed = JSON.parse(jsonText);
    log(`✅ Parsed JSON type: ${typeof parsed}`);
    log(`📋 Parsed JSON keys: ${Object.keys(parsed).join(', ')}`);
    log(`📊 Sending parsed data: ${JSON.stringify(parsed).substring(0, 100)}...`);
    
    sendMessage('generate-diagram', { input: parsed, templateName: currentTemplateName });
    
    // Track diagram generation from upload
    if (window.Analytics) {
      window.Analytics.trackDiagramGeneration(
        parsed.type || 'unknown',
        'upload',
        { templateName: currentTemplateName, jsonLength: jsonText.length }
      );
    }
  } catch (e) {
    log('❌ Invalid JSON: ' + e.message);
    show('upload-validation-status', 'error', 'Invalid JSON: ' + e.message);
  }
}

// Load a template
function loadTemplate(templateId) {
  log(`📐 Loading template: ${templateId}`);
  sendMessage('load-template', { templateId });
}

// Send message to plugin code
function sendMessage(type, data) {
  log(`📤 Sending: ${type}`);
  parent.postMessage({ pluginMessage: { type, ...data } }, '*');
}

// Receive messages from plugin code
window.onmessage = (event) => {
  const msg = event.data.pluginMessage;
  if (!msg) return;
  
  log(`📥 Received: ${msg.type}`);
  
  switch (msg.type) {
    case 'plugin-ready':
      // Plugin initialized
      break;
      
    case 'templates-loaded':
      // Display templates
      const templateList = document.getElementById('templateList');
      if (templateList) {
        if (msg.templates && msg.templates.length > 0) {
          templateList.innerHTML = msg.templates.map(t => 
            `<div class="template-item">
              <div class="template-icon">${t.icon || '📦'}</div>
              <div class="template-info">
                <div class="template-name">${t.name}</div>
                ${t.description ? `<div class="template-desc">${t.description}</div>` : ''}
              </div>
            </div>`
          ).join('');
          
          // Add click handlers to template items
          document.querySelectorAll('.template-item').forEach((item, index) => {
            item.onclick = () => {
              const template = msg.templates[index];
              log(`📐 Template clicked: ${template.name}`);
              loadTemplate(template.id);
            };
          });
        } else {
          templateList.innerHTML = '<p>No templates available</p>';
        }
      }
      break;
      
    case 'template-loaded':
      // Template data received
      if (msg.data) {
        log(`✅ Template loaded: ${msg.templateId}`);
        
        // Store the template name for later use
        currentTemplateName = msg.templateName || msg.templateId || '';
        log(`📋 Template name: ${currentTemplateName}`);
        
        // Populate the JSON textarea with template data
        const jsonInput = document.getElementById('json-input');
        if (jsonInput) {
          jsonInput.value = JSON.stringify(msg.data, null, 2);
        }
        
        // Switch to Paste JSON tab
        switchTab('paste');
        
        // Show success message
        show('validation-status', 'success', `✓ Template loaded: ${currentTemplateName}`);
      }
      break;
      
    case 'json-parsed':
      // JSON was parsed
      if (msg.success) {
        log(`✅ ${msg.message}`);
        showSnackbar(msg.message, 'success');
      } else {
        log(`❌ Parse error: ${msg.error}`);
        showSnackbar('Parse error: ' + msg.error, 'error');
      }
      break;
      
    case 'diagram-generated':
      // Diagram was created
      if (msg.success) {
        log(`✅ ${msg.message}`);
        showSnackbar(msg.message, 'success');
        
        // Auto-refresh export preview if user is on export page with valid format
        const exportPage = document.getElementById('export-page');
        if (exportPage && !exportPage.classList.contains('hidden')) {
          const format = els.exportFormat ? els.exportFormat.value : '';
          if (format && format !== '') {
            log('📄 Auto-refreshing export preview after diagram generation');
            sendMessage('get-export-preview', { format });
          }
        }
      }
      break;
      
    case 'progress-update':
      log(`⏳ ${msg.message}`);
      break;
      
    case 'export-ready':
      log(`✅ Export ready: ${msg.format}`);
      if (msg.data) {
        const jsonStr = JSON.stringify(msg.data, null, 2);
        log('📦 Exported data:');
        log(jsonStr.substring(0, 500) + (jsonStr.length > 500 ? '...' : ''));
        
        // Download the file
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `diagram-export-${Date.now()}.${msg.format}`;
        a.click();
        URL.revokeObjectURL(url);
        
        log(`💾 Downloaded: diagram-export-${Date.now()}.${msg.format}`);
      }
      break;
      
    case 'export-preview':
      log(`📥 Export preview received - success: ${msg.success}, hasData: ${!!msg.data}, hasError: ${!!msg.error}`);
      if (els.exportPreviewCode) {
        if (msg.success && msg.data) {
          const previewText = typeof msg.data === 'string' 
            ? msg.data 
            : JSON.stringify(msg.data, null, 2);
          
          // Get current format from dropdown
          const format = els.exportFormat ? els.exportFormat.value : 'json';
          
          // Apply syntax highlighting based on format
          const highlighted = highlightCode(previewText, format);
          els.exportPreviewCode.innerHTML = highlighted;
          
          log(`✅ Export preview updated (${previewText.length} chars)`);
        } else if (msg.error) {
          els.exportPreviewCode.textContent = `Error: ${msg.error}`;
          log(`❌ Export preview error: ${msg.error}`);
        } else {
          log(`⚠️ Export preview - no data or error in message`);
        }
      } else {
        log(`❌ Export preview code element not found!`);
      }
      break;
      
    case 'ai-diagrams-detected':
      hideProgress();
      if (msg.success && msg.diagrams && msg.diagrams.length > 0) {
        log(`✅ AI detected ${msg.diagrams.length} diagrams`);
        aiDetectedDiagrams = msg.diagrams;
        aiDocumentContent = msg.content;
        
        const aiDiagramsContainer = document.getElementById('ai-diagrams-container');
        const aiDiagramsList = document.getElementById('ai-diagrams-list');
        const combineFlowsContainer = document.getElementById('combine-flows-container');
        
        if (aiDiagramsList) {
          aiDiagramsList.innerHTML = msg.diagrams.map((diagram, index) => {
            const icon = getDiagramIcon(diagram.type);
            
            return `
              <div class="diagram-card" data-diagram-id="${index}">
                <div class="diagram-icon">${icon}</div>
                <div class="diagram-title">${diagram.title}</div>
                <div class="diagram-context">${diagram.description || 'No description'}</div>
              </div>
            `;
          }).join('');
          
          document.querySelectorAll('.diagram-card').forEach((card, index) => {
            card.onclick = () => selectAIDiagram(index);
          });
        }
        
        // Show combine button if there are multiple user flows or task flows
        const flowDiagrams = msg.diagrams.filter(d => d.type === 'user-flow' || d.type === 'task-flow');
        if (combineFlowsContainer && flowDiagrams.length > 1) {
          combineFlowsContainer.classList.remove('hidden');
        } else if (combineFlowsContainer) {
          combineFlowsContainer.classList.add('hidden');
        }
        
        if (aiDiagramsContainer) aiDiagramsContainer.classList.remove('hidden');
      } else if (msg.error) {
        log(`❌ AI analysis error: ${msg.error}`);
        showSnackbar(msg.error, 'error', () => {
          const analyzeBtn = document.getElementById('ai-analyze-btn');
          if (analyzeBtn) analyzeBtn.click();
        });
      } else {
        log('⚠️ No diagrams detected');
        showSnackbar('No diagrams detected in the document.', 'warning');
      }
      break;
      
    case 'creative-type-selected':
      log('🎨 CREATIVE MODE PHASE 1: Type selection received', msg);
      if (msg.success) {
        log(`✅ AI chose: ${msg.chosenType} (confidence: ${msg.confidence})`);
        log(`💡 Reasoning: ${msg.reasoning}`);
        
        // Store the type selection for Phase 2
        window.creativeTypeSelection = {
          chosenType: msg.chosenType,
          reasoning: msg.reasoning,
          confidence: msg.confidence
        };
        
        // Trigger Phase 2 event
        window.dispatchEvent(new CustomEvent('creative-type-ready'));
      } else {
        log(`❌ Creative Mode Phase 1 failed: ${msg.error}`);
        showSnackbar(`Failed to analyze content: ${msg.error}`, 'error');
        hideProgress();
      }
      break;
      
    case 'ai-prompt-loaded':
      if (msg.success && msg.prompt) {
        log(`✅ Prompt loaded for type: ${msg.diagramType}`);
        const aiPrompt = document.getElementById('ai-prompt');
        if (aiPrompt) aiPrompt.value = msg.prompt;
      }
      break;
      
    case 'ai-diagram-extracted':
      console.log('🎉 TEMPLATE FLOW: Step 6 - Received ai-diagram-extracted response', {
        success: msg.success,
        hasData: !!msg.diagramData,
        layoutDirection: msg.layoutDirection,
        error: msg.error,
        isCombiningFlows: isCombiningFlows
      });
      
      // Skip auto-generation if we're in the middle of combining flows
      if (isCombiningFlows) {
        log('⏭️ Skipping auto-generation (combining flows in progress)');
        break;
      }
      
      hideProgress();
      
      if (msg.success && msg.diagramData) {
        log(`✅ Diagram extracted successfully`);
        log('📊 Diagram data:', msg.diagramData);
        if (msg.layoutDirection) {
          log(`🎨 Layout direction: ${msg.layoutDirection}`);
        }
        
        // Generate the diagram in FigJam
        try {
          // Send the diagram data directly to the backend
          const diagramJson = JSON.stringify(msg.diagramData, null, 2);
          log('📤 Sending diagram to generate:', diagramJson.substring(0, 200));
          
          console.log('🎨 TEMPLATE FLOW: Step 7 - Sending generate-diagram message', {
            layoutDirection: msg.layoutDirection
          });
          sendMessage('generate-diagram', { 
            input: msg.diagramData, 
            templateName: 'ai-extracted',
            layoutDirection: msg.layoutDirection
          });
          
          console.log('✅ TEMPLATE FLOW: Step 8 - Complete! Showing success message');
          showSnackbar('Diagram generated successfully!', 'success');
        } catch (error) {
          console.error('❌ TEMPLATE FLOW: Error generating diagram', error);
          log(`❌ Failed to generate diagram: ${error.message}`);
          showSnackbar('Failed to generate diagram: ' + error.message, 'error');
        }
      } else if (msg.error) {
        console.error('❌ TEMPLATE FLOW: AI extraction failed', msg.error);
        log(`❌ AI extraction error: ${msg.error}`);
        showSnackbar(msg.error, 'error');
      }
      break;
      
    case 'progress-detail':
      // Update progress detail message
      const progressDetail = document.getElementById('progress-detail');
      if (progressDetail && msg.detail) {
        progressDetail.textContent = msg.detail;
      }
      break;
    
    case 'debug-log':
      // Log debug messages from plugin sandbox to UI console
      const debugMsg = msg.data ? `${msg.message}\n${msg.data}` : msg.message;
      log(`🔍 ${debugMsg}`);
      break;
      
    case 'error':
      log(`❌ Error: ${msg.message}`);
      break;
  }
};

// Switch tabs
function switchTab(name) {
  // If minimized, expand the plugin first
  const app = document.getElementById('app');
  if (app && app.classList.contains('minimized')) {
    app.classList.remove('minimized');
    const minimizeBtn = document.getElementById('minimizeBtn');
    const icon = minimizeBtn?.querySelector('use');
    if (icon) {
      icon.setAttribute('href', '#icon-chevron-left');
    }
    sendMessage('resize-window', { width: 1000, height: 900 });
    log('📖 Plugin auto-expanded on tab click');
  }
  
  document.querySelectorAll('.nav-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.tab === name);
  });
  document.querySelectorAll('.tab-content').forEach(c => {
    c.classList.toggle('active', c.id === `${name}-tab`);
  });
}

// Show validation status
function show(id, type, message) {
  const el = document.getElementById(id);
  if (el) {
    el.className = `validation-status ${type}`;
    const msgEl = el.querySelector('#validation-message') || el;
    msgEl.textContent = message;
    el.classList.remove('hidden');
  }
}

// Hide element
function hide(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('hidden');
}

// Show patterns
function showPatterns(patterns) {
  const list = document.getElementById('patterns-list');
  const container = document.getElementById('parse-results');
  if (list && container) {
    list.innerHTML = patterns.map(p => 
      `<span class="pattern-badge">${p}</span>`
    ).join('');
    container.classList.remove('hidden');
  }
}

// AI Helper functions
async function generateCreativeModeDiagram(diagram, documentContent, layoutDirection) {
  log('🎨 CREATIVE MODE: Starting two-phase generation');
  showProgress('Phase 1: Analyzing content to choose diagram type...');
  
  try {
    // Phase 1: Analyze and choose type
    const typeSelection = await new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error('Timeout analyzing content'));
      }, 30000);
      
      const phaseHandler = () => {
        clearTimeout(timeoutId);
        window.removeEventListener('creative-type-ready', phaseHandler);
        resolve(window.creativeTypeSelection);
      };
      
      window.addEventListener('creative-type-ready', phaseHandler);
      
      // Build focus prompt for analysis
      const analysisContent = `DIAGRAM TO ANALYZE: "${diagram.title}"
Description: "${diagram.description}"

DOCUMENT CONTENT:
${documentContent}`;
      
      sendMessage('creative-mode-analyze', {
        content: analysisContent
      });
    });
    
    log(`✅ Phase 1 complete: AI chose ${typeSelection.chosenType}`);
    showProgress(`Phase 2: Generating ${typeSelection.chosenType} diagram...`, 
                `AI selected: ${typeSelection.chosenType} (${Math.round(typeSelection.confidence * 100)}% confidence)`);
    
    // Phase 2: Generate with chosen type
    const focusPrompt = `CRITICAL: Extract ONLY the diagram titled "${diagram.title}".
Description: "${diagram.description}"

AI ANALYSIS: This content is best represented as a ${typeSelection.chosenType}.
Reasoning: ${typeSelection.reasoning}

DOCUMENT CONTENT:
{DOCUMENT_CONTENT}

INSTRUCTIONS:
1. Focus ONLY on content related to "${diagram.title}"
2. Generate as ${typeSelection.chosenType} with proper schema
3. Ignore all other diagrams or sections`;
    
    sendMessage('ai-extract-diagram', {
      content: documentContent,
      diagramType: typeSelection.chosenType,
      customPrompt: focusPrompt,
      diagramId: diagram.id,
      layoutDirection: layoutDirection,
      diagramTitle: diagram.title,
      diagramDescription: diagram.description
    });
    
  } catch (error) {
    log(`❌ Creative Mode failed: ${error.message}`);
    showSnackbar(`Creative Mode failed: ${error.message}`, 'error');
    hideProgress();
  }
}

function selectAIDiagram(index) {
  if (index < 0 || index >= aiDetectedDiagrams.length) return;
  
  aiSelectedDiagram = aiDetectedDiagrams[index];
  log(`🎯 Selected diagram: ${aiSelectedDiagram.title}`);
  
  const aiDiagramsContainer = document.getElementById('ai-diagrams-container');
  const aiGenerationSection = document.getElementById('ai-generation-section');
  const aiSelectedDiagramName = document.getElementById('ai-selected-diagram-name');
  const aiDiagramType = document.getElementById('ai-diagram-type');
  
  if (aiSelectedDiagramName) aiSelectedDiagramName.textContent = aiSelectedDiagram.title;
  if (aiDiagramType) aiDiagramType.value = aiSelectedDiagram.type;
  if (aiDiagramsContainer) aiDiagramsContainer.classList.add('hidden');
  if (aiGenerationSection) aiGenerationSection.classList.remove('hidden');
  
  // Show/hide layout direction based on diagram type
  const layoutContainer = document.getElementById('layout-direction-container');
  const flowTypes = ['user-flow', 'task-flow', 'site-map'];
  if (layoutContainer) {
    if (flowTypes.includes(aiSelectedDiagram.type)) {
      layoutContainer.classList.remove('hidden');
      log(`✅ Showing layout direction for ${aiSelectedDiagram.type}`);
    } else {
      layoutContainer.classList.add('hidden');
      log(`❌ Hiding layout direction for ${aiSelectedDiagram.type}`);
    }
  }
  
  sendMessage('ai-get-prompt', { diagramType: aiSelectedDiagram.type });
}

function getDiagramIcon(type) {
  const icons = {
    'service-blueprint': '<svg class="diagram-card-icon"><use href="#icon-route"/></svg>',
    'customer-journey': '<svg class="diagram-card-icon"><use href="#icon-timeline"/></svg>',
    'user-flow': '<svg class="diagram-card-icon"><use href="#icon-account-tree"/></svg>',
    'task-flow': '<svg class="diagram-card-icon"><use href="#icon-checklist"/></svg>',
    'site-map': '<svg class="diagram-card-icon"><use href="#icon-public"/></svg>',
    'experience-map': '<svg class="diagram-card-icon"><use href="#icon-insights"/></svg>'
  };
  return icons[type] || '<svg class="diagram-card-icon"><use href="#icon-bar-chart"/></svg>';
}

function showProgress(message) {
  const overlay = document.getElementById('progress-overlay');
  const messageEl = document.getElementById('progress-message');
  if (overlay) overlay.classList.remove('hidden');
  if (messageEl) messageEl.textContent = message || 'Processing...';
}

function hideProgress() {
  const overlay = document.getElementById('progress-overlay');
  if (overlay) overlay.classList.add('hidden');
}

// Snackbar notification system (Material Design 3)
let snackbarTimeout = null;

function showSnackbar(message, type = 'info', action = null) {
  const snackbar = document.getElementById('snackbar');
  const messageEl = document.getElementById('snackbar-message');
  const actionBtn = document.getElementById('snackbar-action');
  const iconUse = snackbar.querySelector('.snackbar-icon use');
  
  if (!snackbar || !messageEl || !actionBtn || !iconUse) return;
  
  // Clear existing timeout
  if (snackbarTimeout) {
    clearTimeout(snackbarTimeout);
    snackbarTimeout = null;
  }
  
  // Set icon based on type
  const icons = {
    error: '#icon-error',
    warning: '#icon-warning',
    success: '#icon-check',
    info: '#icon-info'
  };
  iconUse.setAttribute('href', icons[type] || icons.info);
  
  // Set message
  messageEl.textContent = message;
  
  // Set type class
  snackbar.className = 'snackbar';
  if (type) snackbar.classList.add(type);
  
  // Handle action button
  if (action && typeof action === 'function') {
    actionBtn.textContent = 'Retry';
    actionBtn.classList.remove('hidden');
    actionBtn.onclick = () => {
      hideSnackbar();
      action();
    };
  } else {
    actionBtn.classList.add('hidden');
  }
  
  // Show snackbar
  snackbar.classList.add('show');
  
  // Auto-hide after duration (longer for errors)
  const duration = type === 'error' ? 7000 : 4000;
  snackbarTimeout = setTimeout(hideSnackbar, duration);
  
  // Log to debug
  log(`📢 Snackbar (${type}): ${message}`);
}

function hideSnackbar() {
  const snackbar = document.getElementById('snackbar');
  if (snackbar) {
    snackbar.classList.remove('show');
  }
  if (snackbarTimeout) {
    clearTimeout(snackbarTimeout);
    snackbarTimeout = null;
  }
}

// Start when DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

log('📜 Script initialized');

// ============================================
// DRAG & DROP FUNCTIONALITY
// ============================================

function setupDropZone(dropZoneId, fileInputId, onFileSelected) {
  const dropZone = document.getElementById(dropZoneId);
  const fileInput = document.getElementById(fileInputId);
  
  if (!dropZone || !fileInput) return;

  // Prevent default drag behaviors
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
    }, false);
  });

  // Highlight drop zone when dragging over
  ['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, () => {
      dropZone.classList.add('drag-over');
    }, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, () => {
      dropZone.classList.remove('drag-over');
    }, false);
  });

  // Handle dropped files
  dropZone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;

    if (files.length > 0) {
      fileInput.files = files;
      onFileSelected(files[0]);
      log(`📎 File dropped: ${files[0].name}`);
    }
  }, false);

  // Click on drop zone to browse
  dropZone.addEventListener('click', (e) => {
    // Don't trigger if clicking the button
    if (!e.target.closest('button')) {
      fileInput.click();
    }
  });
}

// Setup AI diagrams drop zone
setupDropZone('ai-drop-zone', 'ai-file-upload', (file) => {
  // Trigger existing AI file upload handler
  const event = new Event('change');
  document.getElementById('ai-file-upload').dispatchEvent(event);
});

// Setup Upload page drop zone
setupDropZone('upload-drop-zone', 'file-input', (file) => {
  // Trigger existing file upload handler
  const event = new Event('change');
  document.getElementById('file-input').dispatchEvent(event);
});

// Handle browse button clicks
const uploadBrowseBtn = document.getElementById('upload-browse-btn');
if (uploadBrowseBtn) {
  uploadBrowseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('file-input').click();
  });
}

// ============================================
// REDESIGNED UI - MENU NAVIGATION
// ============================================

// Menu button handler
const menuBtn = document.getElementById('menuBtn');
const dropdownMenu = document.getElementById('dropdown-menu');

if (menuBtn && dropdownMenu) {
  menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdownMenu.classList.toggle('hidden');
    log(dropdownMenu.classList.contains('hidden') ? '📋 Menu closed' : '📋 Menu opened');
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!dropdownMenu.contains(e.target) && e.target !== menuBtn) {
      dropdownMenu.classList.add('hidden');
    }
  });
}

// Menu item navigation
document.querySelectorAll('.menu-item').forEach(item => {
  item.addEventListener('click', () => {
    const pageName = item.dataset.page;
    log(`🖱️ Menu item clicked: ${pageName}`);
    switchPage(pageName);
    dropdownMenu?.classList.add('hidden');
  });
});

log(`✅ Menu items initialized: ${document.querySelectorAll('.menu-item').length} items`);

// Minimized navigation handlers
document.querySelectorAll('.minimized-nav-item').forEach(item => {
  item.addEventListener('click', () => {
    const pageName = item.dataset.page;
    log(`📖 Minimized nav clicked: ${pageName}`);
    
    // Expand plugin
    const app = document.getElementById('app');
    if (app) {
      app.classList.remove('minimized');
      sendMessage('resize-window', { width: 1000, height: 900 });
      log('📖 Plugin expanded from minimized nav');
    }
    
    // Switch to selected page
    switchPage(pageName);
  });
});

log(`✅ Minimized nav items initialized: ${document.querySelectorAll('.minimized-nav-item').length} items`);

// Switch pages (replaces switchTab)
function switchPage(pageName) {
  log(`🔄 Switching to page: ${pageName}`);
  
  // Track page view
  if (window.Analytics) {
    window.Analytics.trackPageView(pageName);
  }
  
  // If minimized, expand the plugin first
  const app = document.getElementById('app');
  if (app && app.classList.contains('minimized')) {
    app.classList.remove('minimized');
    const minimizeBtn = document.getElementById('minimizeBtn');
    const icon = minimizeBtn?.querySelector('use');
    if (icon) {
      icon.setAttribute('href', '#icon-minimize');
    }
    sendMessage('resize-window', { width: 1000, height: 900 });
    log('📖 Plugin auto-expanded on page navigation');
  }

  // Hide all pages
  document.querySelectorAll('.page-content').forEach(page => {
    page.classList.remove('active');
    page.classList.add('hidden');
    log(`  Hidden: ${page.id}`);
  });

  // Show selected page
  const pageId = `${pageName}-page`;
  const selectedPage = document.getElementById(pageId);
  if (selectedPage) {
    selectedPage.classList.remove('hidden');
    selectedPage.classList.add('active');
    log(`  ✅ Showing: ${pageId}`);
    
    // If switching to export page, only load preview if a format is selected
    if (pageName === 'export' && els.exportFormat) {
      const format = els.exportFormat.value;
      if (format && format !== '') {
        log(`📄 Auto-loading export preview for format: ${format}`);
        sendMessage('get-export-preview', { format });
      } else {
        log(`📄 Export page loaded - waiting for format selection`);
      }
    }
  } else {
    log(`  ❌ Page not found: ${pageId}`);
  }
}

// Update tab switching for backward compatibility
function switchTab(name) {
  // Map old tab names to new page names
  const tabToPageMap = {
    'paste': 'paste',
    'upload': 'upload',
    'ai-extract': 'ai-diagrams',
    'templates': 'templates',
    'export': 'export'
  };
  
  const pageName = tabToPageMap[name] || name;
  switchPage(pageName);
}

// ============================================
// TEMPLATE FUNCTIONS
// ============================================

/**
 * Toggle template prompt accordion
 */
function toggleTemplatePrompt(templateId) {
  const promptSection = document.getElementById(`prompt-${templateId}`);
  const expandBtn = event.currentTarget;
  
  if (promptSection.classList.contains('hidden')) {
    promptSection.classList.remove('hidden');
    expandBtn.classList.add('expanded');
    log(`📖 Expanded prompt for: ${templateId}`);
    
    // Track template prompt viewed
    if (window.Analytics) {
      window.Analytics.trackTemplateAction(templateId, 'prompt_viewed');
    }
  } else {
    promptSection.classList.add('hidden');
    expandBtn.classList.remove('expanded');
    log(`📕 Collapsed prompt for: ${templateId}`);
  }
}

/**
 * Toggle layout direction for flow templates
 */
function toggleLayoutDirection(templateId) {
  const layoutSelect = document.getElementById(`layout-direction-${templateId}`);
  const layoutLabel = document.getElementById(`layout-label-${templateId}`);
  const layoutToggleBtn = document.getElementById(`layout-toggle-${templateId}`);
  
  if (!layoutSelect) return;
  
  // Toggle between horizontal and vertical
  const currentValue = layoutSelect.value;
  const newValue = currentValue === 'horizontal' ? 'vertical' : 'horizontal';
  
  layoutSelect.value = newValue;
  
  // Update button label and icon
  if (layoutLabel) {
    layoutLabel.textContent = newValue === 'horizontal' ? 'Horizontal' : 'Vertical';
  }
  
  // Update icon (swap horizontal/vertical)
  if (layoutToggleBtn) {
    const svg = layoutToggleBtn.querySelector('svg use');
    if (svg) {
      svg.setAttribute('href', newValue === 'horizontal' ? '#icon-swap-horiz' : '#icon-swap-vert');
    }
  }
  
  log(`🔄 Layout direction toggled to: ${newValue} for ${templateId}`);
}

/**
 * Generate diagram from template
 */
function generateFromTemplate(templateId) {
  console.log('🎯 TEMPLATE FLOW: Step 1 - Button clicked', { templateId });
  
  const promptTextarea = document.getElementById(`prompt-text-${templateId}`);
  const customPrompt = promptTextarea ? promptTextarea.value : '';
  
  if (!customPrompt) {
    console.error('❌ TEMPLATE FLOW: No prompt found');
    showSnackbar('No prompt found for this template', 'error');
    return;
  }
  
  console.log('📝 TEMPLATE FLOW: Step 2 - Prompt retrieved', { 
    promptLength: customPrompt.length,
    preview: customPrompt.substring(0, 100) + '...'
  });
  
  // Get layout direction for flow-type diagrams
  const flowTypes = ['user-flow', 'task-flow', 'site-map'];
  let layoutDirection = 'horizontal'; // default
  
  if (flowTypes.includes(templateId)) {
    const layoutSelect = document.getElementById(`layout-direction-${templateId}`);
    if (layoutSelect) {
      layoutDirection = layoutSelect.value;
      console.log(`🎨 TEMPLATE FLOW: Layout direction for ${templateId}: ${layoutDirection}`);
    }
  }
  
  log(`🚀 Generating diagram from template: ${templateId}`);
  log(`📝 Custom prompt length: ${customPrompt.length} characters`);
  if (flowTypes.includes(templateId)) {
    log(`🎨 Layout direction: ${layoutDirection}`);
  }
  
  // Track template generation
  if (window.Analytics) {
    window.Analytics.trackTemplateAction(templateId, 'generated', {
      promptLength: customPrompt.length,
      layoutDirection: flowTypes.includes(templateId) ? layoutDirection : undefined
    });
  }
  
  // Stay on templates page - don't switch pages
  // switchPage('ai-diagrams');
  
  console.log('⏳ TEMPLATE FLOW: Step 3 - Showing progress overlay');
  // Show progress
  showProgress('Analyzing with AI...', 'Preparing to generate diagram from template');
  
  console.log('📤 TEMPLATE FLOW: Step 4 - Sending message to backend', {
    type: 'analyze-with-template',
    templateId,
    promptLength: customPrompt.length,
    layoutDirection,
    contextLength: `Generate a ${templateId} diagram based on best practices`.length
  });
  
  // Send the custom prompt to the backend for AI analysis
  // This will use the document analysis workflow but with the template prompt
  sendMessage('analyze-with-template', {
    templateId,
    customPrompt,
    layoutDirection,
    context: `Generate a ${templateId} diagram based on best practices`
  });
  
  console.log('✅ TEMPLATE FLOW: Step 5 - Message sent, waiting for response...');
}

// Combine all user flows into one end-to-end flow
async function combineAllUserFlows() {
  log('🔗 Showing combine & convert screen');
  
  // Filter for user-flow and task-flow diagrams
  const flowDiagrams = aiDetectedDiagrams.filter(d => 
    d.type === 'user-flow' || d.type === 'task-flow'
  );
  
  if (flowDiagrams.length === 0) {
    showSnackbar('No user flows found to combine', 'warning');
    return;
  }
  
  log(`🔗 Found ${flowDiagrams.length} flows to combine`);
  
  // Store flows for later use
  window.flowsToMerge = flowDiagrams;
  
  // Hide diagrams list, show combine-convert screen
  const aiDiagramsContainer = document.getElementById('ai-diagrams-container');
  if (aiDiagramsContainer) aiDiagramsContainer.classList.add('hidden');
  
  const combineFlowsContainer = document.getElementById('combine-flows-container');
  if (combineFlowsContainer) combineFlowsContainer.classList.add('hidden');
  
  const combineConvertSection = document.getElementById('combine-convert-section');
  if (combineConvertSection) combineConvertSection.classList.remove('hidden');
  
  // Set default selection to user-flow
  selectCombineDiagramType('user-flow');
}

// Combine multiple flow data objects into one end-to-end flow
function combineFlowData(flows, diagrams) {
  const allNodes = [];
  const nodeIdMap = new Map(); // Map old IDs to new IDs
  let globalNodeIndex = 0;
  
  // First pass: Create all nodes with new IDs
  flows.forEach((flow, flowIndex) => {
    const flowTitle = diagrams[flowIndex].title;
    const flowData = flow.data.userFlow || flow.data.taskFlow || [];
    
    log(`🔗 Processing flow ${flowIndex + 1}: "${flowTitle}" with ${flowData.length} nodes`);
    
    flowData.forEach((node, nodeIndex) => {
      const oldId = node.id;
      const newId = `flow${flowIndex + 1}_node${nodeIndex + 1}`;
      
      // Store mapping from old ID to new ID for this flow
      nodeIdMap.set(`${flowIndex}_${oldId}`, newId);
      
      // Add flow title prefix to first node of each flow
      const label = nodeIndex === 0 
        ? `[${flowTitle}] ${node.label}`
        : node.label;
      
      // Only first flow has 'start', others start as 'process'
      const nodeType = node.type === 'start' && flowIndex > 0 ? 'process' : node.type;
      
      allNodes.push({
        id: newId,
        label: label,
        type: nodeType,
        next: null, // Will update in second pass
        _originalFlowIndex: flowIndex, // Temp field for tracking
        _originalNodeIndex: nodeIndex,
        _originalNext: node.next
      });
      
      globalNodeIndex++;
    });
  });
  
  log(`🔗 Created ${allNodes.length} total nodes from ${flows.length} flows`);
  
  // Second pass: Update 'next' references and connect flows
  let currentNodeIndex = 0;
  flows.forEach((flow, flowIndex) => {
    const flowData = flow.data.userFlow || flow.data.taskFlow || [];
    const flowNodeCount = flowData.length;
    
    for (let i = 0; i < flowNodeCount; i++) {
      const nodeGlobalIndex = currentNodeIndex + i;
      const node = allNodes[nodeGlobalIndex];
      const originalNode = flowData[i];
      
      if (originalNode.next) {
        // Handle both string IDs and complex next objects
        if (typeof originalNode.next === 'string') {
          // Simple string ID reference
          const mappedNext = nodeIdMap.get(`${flowIndex}_${originalNode.next}`);
          if (mappedNext) {
            node.next = mappedNext;
          } else {
            log(`⚠️ Warning: Could not map next ID "${originalNode.next}" for node ${node.id}`);
          }
        } else if (typeof originalNode.next === 'object' && originalNode.next !== null) {
          // Complex next object (branches/conditions) - simplify to just take first path
          if (originalNode.next.true) {
            const mappedNext = nodeIdMap.get(`${flowIndex}_${originalNode.next.true}`);
            if (mappedNext) {
              node.next = mappedNext;
            }
          } else if (originalNode.next.false) {
            const mappedNext = nodeIdMap.get(`${flowIndex}_${originalNode.next.false}`);
            if (mappedNext) {
              node.next = mappedNext;
            }
          }
        }
      } else if (i === flowNodeCount - 1 && flowIndex < flows.length - 1) {
        // Last node of current flow (but not the last flow overall)
        // Connect to first node of next flow
        const nextFlowFirstNodeIndex = currentNodeIndex + flowNodeCount;
        if (nextFlowFirstNodeIndex < allNodes.length) {
          node.type = 'process'; // Change from 'end' to 'process'
          node.next = allNodes[nextFlowFirstNodeIndex].id;
          log(`🔗 Connecting flow ${flowIndex + 1} end to flow ${flowIndex + 2} start: ${node.id} → ${node.next}`);
        }
      } else if (nodeGlobalIndex === allNodes.length - 1) {
        // Very last node in the entire combined flow
        node.type = 'end';
        node.next = null;
      }
      
      // Clean up temporary fields
      delete node._originalFlowIndex;
      delete node._originalNodeIndex;
      delete node._originalNext;
    }
    
    currentNodeIndex += flowNodeCount;
  });
  
  return {
    type: 'user-flow',
    title: 'End-to-End Combined User Flow',
    description: `Combined ${flows.length} user flows: ${diagrams.map(d => d.title).join(' → ')}`,
    data: {
      userFlow: allNodes
    }
  };
}

// ============================================
// COMBINE & CONVERT FUNCTIONALITY
// ============================================

let selectedCombineDiagramType = 'user-flow';

// Select diagram type for combining flows
function selectCombineDiagramType(type) {
  selectedCombineDiagramType = type;
  
  log(`📊 Selected diagram type: ${type}`);
  
  const layoutContainer = document.getElementById('combine-layout-direction-container');
  const flowTypes = ['user-flow', 'task-flow', 'site-map', 'creative-mode'];
  
  // Update UI selection and move layout direction under selected option
  document.querySelectorAll('.diagram-type-option').forEach(option => {
    if (option.dataset.type === type) {
      option.classList.add('selected');
      
      // Move layout direction container inside this option if it's a flow type
      if (flowTypes.includes(type) && layoutContainer) {
        // Remove from current parent
        if (layoutContainer.parentElement) {
          layoutContainer.remove();
        }
        
        // Insert after the diagram-type-info div
        option.appendChild(layoutContainer);
        layoutContainer.classList.remove('hidden');
        
        log(`✅ Moved layout direction under ${type}`);
        
        // Set default to "auto" for creative mode, "horizontal" for others
        const layoutSelect = document.getElementById('combine-layout-direction');
        if (layoutSelect) {
          if (type === 'creative-mode') {
            layoutSelect.value = 'auto';
          } else if (layoutSelect.value === 'auto') {
            // If switching from creative mode to another type, reset to horizontal
            layoutSelect.value = 'horizontal';
          }
        }
      }
    } else {
      option.classList.remove('selected');
    }
  });
  
  // Hide layout direction if not a flow type
  if (!flowTypes.includes(type) && layoutContainer) {
    layoutContainer.classList.add('hidden');
    log(`❌ Hiding layout direction for ${type}`);
  }
  
  // Load and display the prompt for this type
  loadCombinePrompt(type);
}

// Load the appropriate AI prompt based on selected diagram type
function loadCombinePrompt(type) {
  const promptTextarea = document.getElementById('combine-prompt-text');
  if (!promptTextarea) return;
  
  const prompts = {
    'creative-mode': `You are an expert UX designer and information architect with full creative freedom to design the perfect diagram.

TASK: Analyze the provided flows and create the MOST SUITABLE diagram type, visual style, and layout for this information.

🚨 CRITICAL INSTRUCTION: You MUST NOT default to "user-flow" unless the data genuinely requires branching decision paths. Analyze the actual content structure and choose the diagram type that BEST represents the information:

DECISION CRITERIA - Choose diagram type based on ACTUAL CONTENT:

1. **customer-journey** - Use when data contains:
   - Timeline or sequential phases (Planning → Research → Design → Build → Launch)
   - Emotional states or feelings
   - Touchpoints across a journey
   - Experience metrics over time
   - Example: "Onboarding journey from awareness to active use"

2. **service-blueprint** - Use when data shows:
   - Multiple layers/swimlanes (Customer, Frontend, Backend, Support)
   - Different stakeholder perspectives
   - Service processes with behind-the-scenes actions
   - System interactions across layers
   - Example: "How a feature request flows through different teams"

3. **experience-map** - Use when data represents:
   - Broad human experience phases (not just one specific task)
   - Lifecycle stages
   - Long-term user evolution
   - Multi-stage transformation
   - Example: "From prospect to power user lifecycle"

4. **task-flow** - Use when data is:
   - Simple linear sequence WITHOUT decisions
   - Step-by-step procedures
   - Straightforward workflows
   - No branching paths
   - Example: "Steps to enable a feature"

5. **site-map** - Use when data shows:
   - Hierarchical structure
   - Parent-child relationships
   - Information architecture
   - Navigation structure
   - Example: "Application navigation hierarchy"

6. **user-flow** - ONLY use when data has:
   - Multiple decision points with YES/NO branches
   - Conditional logic throughout
   - Different outcome paths based on choices
   - Complex branching scenarios
   - Example: "Different paths based on user type and preferences"

ANALYSIS QUESTIONS TO ASK YOURSELF:
- ❓ Is there a timeline with phases? → customer-journey or experience-map
- ❓ Are there multiple layers/stakeholders? → service-blueprint
- ❓ Is it linear without decisions? → task-flow
- ❓ Is it hierarchical/tree structure? → site-map
- ❓ Does it have many decision branches? → user-flow

COLOR & SHAPE CREATIVITY:
Generate UNIQUE colors that differ from these defaults:
- ❌ AVOID: Blue (0, 0.4, 0.729), Orange (0.804, 0.443, 0.004)
- ✅ TRY: Purples, Teals, Greens, Magentas, Cyans - be creative!

Shape variety:
- SQUARE for stable/structural elements
- ROUNDED_RECTANGLE for welcoming/soft concepts  
- DIAMOND for decision points

REQUIRED OUTPUT:
{
  "type": "[customer-journey|service-blueprint|experience-map|task-flow|site-map|user-flow]",
  "title": "[Descriptive title matching chosen type]",
  "description": "[Explain WHY you chose this specific diagram type]",
  "visualStyle": {
    "colors": {
      "primary": {"r": [0-1], "g": [0-1], "b": [0-1]},  // Choose unique colors!
      "secondary": {"r": [0-1], "g": [0-1], "b": [0-1]},
      "success": {"r": [0-1], "g": [0-1], "b": [0-1]},
      "warning": {"r": [0-1], "g": [0-1], "b": [0-1]},
      "error": {"r": [0-1], "g": [0-1], "b": [0-1]},
      "info": {"r": [0-1], "g": [0-1], "b": [0-1]}
    },
    "nodeStyles": {
      "[node-type]": {
        "fill": {"r": 1, "g": 1, "b": 1},
        "stroke": {"r": [0-1], "g": [0-1], "b": [0-1]},
        "strokeWeight": 2,
        "shape": "SQUARE|ROUNDED_RECTANGLE|DIAMOND"
      }
    },
    "layout": {
      "direction": "horizontal|vertical",
      "spacing": 100-200,
      "alignment": "center"
    }
  },
  "data": { [structure matching chosen diagram type] }
}

🎨 BE BOLD! Choose the diagram type that TRULY serves the content best, not what's easiest!`,
    
    'user-flow': `You are a UX designer combining multiple user flows into one comprehensive end-to-end flow.

TASK: Merge the provided user flows into a single cohesive flowchart that shows the complete user journey.

RULES:
1. Identify common/duplicate steps and merge them intelligently
2. Preserve decision points and branching logic
3. Maintain chronological order of actions
4. Connect flows logically where they intersect
5. Use "start", "process", "decision", and "end" node types
6. Each node must have: id, label, type, next

OUTPUT FORMAT:
{
  "type": "user-flow",
  "title": "End-to-End Combined User Flow",
  "description": "Brief description",
  "data": {
    "userFlow": [
      {"id": "start", "label": "Start", "type": "start", "next": "step1"},
      {"id": "step1", "label": "Action", "type": "process", "next": "decision1"},
      {"id": "decision1", "label": "Choice?", "type": "decision", "next": {"Yes": "step2", "No": "step3"}},
      {"id": "end", "label": "Complete", "type": "end", "next": null}
    ]
  }
}`,
    
    'customer-journey': `You are a UX researcher transforming user flows into a comprehensive Customer Journey Map.

TASK: Analyze the provided user flows and create a timeline-based customer journey with phases, actions, emotions, and touchpoints.

CRITICAL: Use HORIZONTAL SWIMLANE structure with phases array.

IMPORTANT: Create as many phases as needed to represent the complete journey. Include as many touchpoints, actions, thoughts, and pain points as exist in the flows - do NOT limit arrays to a fixed number.

OUTPUT FORMAT:
{
  "type": "customer-journey",
  "title": "Customer Journey Map",
  "description": "End-to-end customer experience",
  "data": {
    "phases": [
      {
        "name": "Discovery",
        "actions": ["User sees need", "Searches for solution"],
        "touchpoints": ["Search engine", "Social media"],
        "thoughts": ["What options exist?", "Which is best?"],
        "emotions": "curious",
        "painPoints": ["Too many choices", "Unclear information"],
        "opportunities": ["Clear comparison", "Guided selection"]
      }
    ]
  }
}

Extract emotional highs/lows, key touchpoints, and pain points from the flow steps. Include ALL phases and touchpoints found in the source flows.`,
    
    'service-blueprint': `You are a service designer transforming user flows into a comprehensive Service Blueprint.

TASK: Convert the provided flows into a multi-layer service blueprint showing customer actions, frontstage, backstage, and support processes.

IMPORTANT: Create as many stages as needed (typically 3-8). Include as many actions, touchpoints, and processes in each array as exist in the flows - do NOT limit arrays.

OUTPUT FORMAT:
{
  "type": "service-blueprint",
  "title": "Service Blueprint",
  "description": "End-to-end service design",
  "data": {
    "serviceBlueprint": {
      "stages": [
        {
          "name": "Stage Name",
          "customerActions": ["What customer does"],
          "frontstage": ["Visible employee actions"],
          "backstage": ["Behind-the-scenes actions"],
          "support": ["Systems and processes"],
          "evidence": ["Physical/digital evidence"]
        }
      ]
    }
  }
}

Map each flow step to appropriate service layers. Include ALL stages and actions from the source flows.`,
    
    'experience-map': `You are a UX researcher transforming user flows into a comprehensive Experience Map.

TASK: Create a persona-agnostic experience map showing broad human behavior patterns across the combined flows.

CRITICAL: Use HORIZONTAL SWIMLANE structure with phases array.

IMPORTANT: Extract ALL phases from the flows. Include as many touchpoints, actions, thoughts, and pain points as needed - do NOT limit arrays to a fixed number.

OUTPUT FORMAT:
{
  "type": "experience-map",
  "title": "Experience Map",
  "description": "Broad user experience patterns",
  "data": {
    "phases": [
      {
        "name": "Discover",
        "actions": ["General discovery behaviors"],
        "touchpoints": ["All channels"],
        "thoughts": ["Common questions"],
        "emotions": "emotional state",
        "painPoints": ["Common frustrations"],
        "opportunities": ["Improvement areas"]
      }
    ]
  }
}

Focus on broad patterns, not specific product features. Include ALL phases and touchpoints from the source flows.`
  };
  
  promptTextarea.value = prompts[type] || prompts['user-flow'];
}

// Toggle prompt accordion
function toggleCombinePromptAccordion() {
  const header = document.getElementById('combine-prompt-toggle');
  const content = document.getElementById('combine-prompt-content');
  
  if (content.classList.contains('hidden')) {
    content.classList.remove('hidden');
    header.classList.add('open');
  } else {
    content.classList.add('hidden');
    header.classList.remove('open');
  }
}

// Cancel combine & convert, go back to diagrams list
function cancelCombineConvert() {
  const combineConvertSection = document.getElementById('combine-convert-section');
  if (combineConvertSection) combineConvertSection.classList.add('hidden');
  
  const aiDiagramsContainer = document.getElementById('ai-diagrams-container');
  if (aiDiagramsContainer) aiDiagramsContainer.classList.remove('hidden');
  
  const combineFlowsContainer = document.getElementById('combine-flows-container');
  if (combineFlowsContainer) combineFlowsContainer.classList.remove('hidden');
}

// Helper: Get type-specific extraction guidance
function getTypeSpecificGuidance(diagramType, diagramTitle) {
  const guidance = {
    'customer-journey': `
STRUCTURE: "phases" array at ROOT level (NO "data" wrapper)
REQUIRED FIELDS per phase:
- name: Phase name
- actions: Array of customer actions
- thoughts: Array of customer thoughts/questions  
- emotions: Array of emotions (["happy", "frustrated"])
- touchpoints: Array of interaction points
- painPoints: Array of customer pain points
- opportunities: Array of improvement opportunities

EXAMPLE:
{
  "type": "customer-journey",
  "title": "Customer Onboarding Journey",
  "description": "...",
  "phases": [
    {
      "name": "Discovery",
      "actions": ["Search online", "Ask friends"],
      "thoughts": ["What options exist?"],
      "emotions": ["curious", "overwhelmed"],
      "touchpoints": ["Website", "Social media"],
      "painPoints": ["Too many choices"],
      "opportunities": ["Better filtering"]
    }
  ]
}`,
    
    'experience-map': `
STRUCTURE: "phases" array at ROOT level (NO "data" wrapper)
REQUIRED FIELDS per phase:
- name: Phase name
- actions: Array of user actions
- thoughts: Array of user thoughts
- emotions: String emotion (excited/anxious/satisfied)
- touchpoints: Array of touchpoints/channels
- painPoints: Array of friction points
- opportunities: Array of improvement areas

EXAMPLE:
{
  "type": "experience-map",
  "title": "User Experience Map",
  "description": "...",
  "phases": [
    {
      "name": "Onboarding",
      "actions": ["Sign up", "Complete profile"],
      "thoughts": ["Is this secure?", "Will this take long?"],
      "emotions": "cautious",
      "touchpoints": ["Web app", "Email"],
      "painPoints": ["Long form", "Unclear requirements"],
      "opportunities": ["Progressive disclosure", "Helpful tooltips"]
    }
  ]
}`,
    
    'service-blueprint': `
STRUCTURE: "swimlanes" array at ROOT level (NO "data" wrapper)
REQUIRED FIELDS per swimlane:
- lane: Lane name
- customerActions: Array of customer actions
- frontstageActions: Array of visible employee actions
- backstageActions: Array of invisible employee actions
- supportProcesses: Array of support/infrastructure processes

REQUIRED LANES (in this order):
1. Customer Actions
2. Frontstage
3. Backstage
4. Support Processes

EXAMPLE:
{
  "type": "service-blueprint",
  "title": "Service Blueprint",
  "description": "...",
  "swimlanes": [
    {
      "lane": "Customer Actions",
      "customerActions": ["Browse menu", "Place order"],
      "frontstageActions": [],
      "backstageActions": [],
      "supportProcesses": []
    },
    {
      "lane": "Frontstage",
      "customerActions": [],
      "frontstageActions": ["Take order", "Serve food"],
      "backstageActions": [],
      "supportProcesses": []
    }
  ]
}`,
    
    'user-flow': `
STRUCTURE: "userFlow" array inside "data" object
REQUIRED FIELDS per node:
- id: Node ID (string)
- label: Node description
- type: "start" | "screen" | "process" | "decision" | "end"
- next: Next node ID (string) OR decision object OR null

EXAMPLE:
{
  "type": "user-flow",
  "title": "User Flow",
  "description": "...",
  "data": {
    "userFlow": [
      {"id": "1", "label": "User lands on homepage", "type": "start", "next": "2"},
      {"id": "2", "label": "Click sign up", "type": "decision", "next": {"Has account": "3", "New user": "4"}},
      {"id": "3", "label": "Login", "type": "screen", "next": "5"},
      {"id": "4", "label": "Complete signup form", "type": "process", "next": "5"},
      {"id": "5", "label": "Dashboard", "type": "end", "next": null}
    ]
  }
}`,
    
    'task-flow': `
STRUCTURE: "taskFlow" array inside "data" object (LINEAR, NO decisions)
REQUIRED FIELDS per node:
- id: Node ID (string)
- label: Task description
- type: "start" | "action" | "end"
- next: Next node ID (string) OR null for end

CRITICAL: Task flows are LINEAR - no branching or decision nodes!

EXAMPLE:
{
  "type": "task-flow",
  "title": "Task Flow",
  "description": "...",
  "data": {
    "taskFlow": [
      {"id": "1", "label": "Open application", "type": "start", "next": "2"},
      {"id": "2", "label": "Enter credentials", "type": "action", "next": "3"},
      {"id": "3", "label": "Submit login", "type": "end", "next": null}
    ]
  }
}`,
    
    'site-map': `
STRUCTURE: "siteMap" array inside "data" object (hierarchical)
REQUIRED FIELDS per page:
- id: Page ID (string)
- label: Page name/label
- type: "page"
- parent: Parent page ID (string) OR null for root
- children: Array of child page IDs

EXAMPLE:
{
  "type": "site-map",
  "title": "Site Map",
  "description": "...",
  "data": {
    "siteMap": [
      {"id": "home", "label": "Home", "type": "page", "parent": null, "children": ["about", "products"]},
      {"id": "about", "label": "About Us", "type": "page", "parent": "home", "children": []},
      {"id": "products", "label": "Products", "type": "page", "parent": "home", "children": ["product1", "product2"]}
    ]
  }
}`
  };
  
  return guidance[diagramType] || `Extract as ${diagramType} with proper JSON structure.`;
}

// Generate combined diagram with selected type
async function generateCombinedDiagram() {
  log('🔗 Generating combined diagram as type:', selectedCombineDiagramType);
  
  const flowDiagrams = window.flowsToMerge;
  if (!flowDiagrams || flowDiagrams.length === 0) {
    showSnackbar('No flows available to combine', 'error');
    return;
  }
  
  // Set flag to prevent global handler interference
  isCombiningFlows = true;
  
  showProgress(`Extracting and combining ${flowDiagrams.length} flows...`);
  
  try {
    // Extract all flows SEQUENTIALLY to avoid rate limits
    const extractedFlows = [];
    
    // Determine the extraction type: use TARGET type for combining (unless creative mode)
    // This ensures all extracted flows have the same JSON structure as the target
    const extractionType = selectedCombineDiagramType === 'creative-mode' 
      ? 'user-flow' // Default to user-flow for creative mode (will be converted later)
      : selectedCombineDiagramType; // Use target type for all extractions
    
    log(`🎯 Extraction strategy: Using ${extractionType} format for all flows (target: ${selectedCombineDiagramType})`);
    
    for (let i = 0; i < flowDiagrams.length; i++) {
      const diagram = flowDiagrams[i];
      
      log(`📤 Extracting flow ${i + 1}/${flowDiagrams.length}: ${diagram.title} as ${extractionType}`);
      
      const flowData = await new Promise((resolve, reject) => {
        const timeoutId = setTimeout(() => {
          reject(new Error(`Timeout extracting ${diagram.title}`));
        }, 30000);
        
        const messageHandler = (event) => {
          const msg = event.data.pluginMessage;
          if (msg.type === 'ai-diagram-extracted' && msg.diagramId === diagram.id) {
            clearTimeout(timeoutId);
            window.removeEventListener('message', messageHandler);
            if (msg.success) {
              resolve(msg.diagramData);
            } else {
              reject(new Error(msg.error));
            }
          }
        };
        
        window.addEventListener('message', messageHandler);
        
        // Build type-specific focus prompt
        const typeGuidance = getTypeSpecificGuidance(extractionType, diagram.title);
        
        const focusPrompt = `CRITICAL: Extract ONLY the diagram titled "${diagram.title}".
Description: "${diagram.description}"

TARGET FORMAT: ${extractionType}
${typeGuidance}

DOCUMENT CONTENT:
{DOCUMENT_CONTENT}

INSTRUCTIONS:
1. Focus ONLY on content related to "${diagram.title}"
2. Ignore all other diagrams, flows, or sections in the document
3. Extract in ${extractionType} format with proper JSON structure
4. Follow the exact schema for ${extractionType} diagrams`;
        
        sendMessage('ai-extract-diagram', {
          content: aiDocumentContent,
          diagramType: extractionType, // Use target type, not source type!
          diagramId: diagram.id,
          customPrompt: focusPrompt,
          diagramTitle: diagram.title,
          diagramDescription: diagram.description
        });
      });
      
      extractedFlows.push({
        title: diagram.title,
        type: extractionType, // Store the extraction type (target format), not original source type
        data: flowData
      });
      
      // Add delay between extractions to avoid rate limits (5 seconds)
      if (i < flowDiagrams.length - 1) {
        log(`⏸️ Waiting 5 seconds before next extraction to avoid rate limits...`);
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }
    
    log(`✅ Extracted ${extractedFlows.length} flows`);
    
    // Get the custom prompt
    const customPrompt = document.getElementById('combine-prompt-text').value;
    
    // Debug: Log first 200 chars of prompt to verify it's the new one
    log(`📝 Using prompt (first 200 chars): ${customPrompt.substring(0, 200)}...`);
    
    // Get layout direction if applicable
    const layoutDirectionSelect = document.getElementById('combine-layout-direction');
    const layoutDirection = layoutDirectionSelect ? layoutDirectionSelect.value : 'auto';
    
    log(`🎨 Layout direction: ${layoutDirection}`);
    
    let combinedDiagram;
    let finalDiagramType = selectedCombineDiagramType;
    
    // TWO-PHASE CREATIVE MODE: If target is creative-mode, first analyze to choose type
    if (selectedCombineDiagramType === 'creative-mode') {
      log('🎨 CREATIVE MODE: Starting two-phase workflow for combined flows');
      
      // PHASE 1: Analyze combined flows to choose best diagram type
      showProgress('Phase 1: Analyzing combined flows to choose best diagram type...');
      
      // Build combined content for analysis
      const combinedContent = extractedFlows.map((flow, idx) => 
        `=== Flow ${idx + 1}: ${flow.title} (${flow.type}) ===\n${JSON.stringify(flow.data, null, 2)}`
      ).join('\n\n');
      
      const typeSelection = await new Promise((resolve, reject) => {
        const timeoutId = setTimeout(() => {
          reject(new Error('Timeout during type selection'));
        }, 30000);
        
        const handler = (event) => {
          const msg = event.data.pluginMessage;
          if (msg.type === 'creative-type-selected' && msg.diagramId === 'combined-flow') {
            clearTimeout(timeoutId);
            window.removeEventListener('message', handler);
            if (msg.success) {
              resolve(msg.typeSelection);
            } else {
              reject(new Error(msg.error || 'Failed to select type'));
            }
          }
        };
        
        window.addEventListener('message', handler);
        
        sendMessage('creative-mode-analyze', {
          content: combinedContent,
          diagramId: 'combined-flow',
          context: `Analyzing ${extractedFlows.length} combined flows`
        });
      });
      
      log(`✅ PHASE 1 COMPLETE: AI chose ${typeSelection.chosenType} (confidence: ${typeSelection.confidence})`);
      log(`💡 Reasoning: ${typeSelection.reasoning}`);
      
      finalDiagramType = typeSelection.chosenType;
      
      // PHASE 2: Generate with chosen type
      showProgress(`Phase 2: Generating ${finalDiagramType} diagram from combined flows...`);
    } else {
      // Standard single-phase for non-creative modes
      showProgress('Combining flows with AI...');
    }
    
    // Send to backend for AI combination and wait for response
    combinedDiagram = await new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error('Timeout combining flows'));
      }, 60000); // 60 second timeout for combining
      
      const messageHandler = (event) => {
        const msg = event.data.pluginMessage;
        if (msg.type === 'ai-diagram-extracted' && msg.diagramId === 'combined-flow') {
          clearTimeout(timeoutId);
          window.removeEventListener('message', messageHandler);
          if (msg.success) {
            resolve(msg.diagramData);
          } else {
            reject(new Error(msg.error || 'Failed to combine flows'));
          }
        }
      };
      
      window.addEventListener('message', messageHandler);
      
      sendMessage('combine-and-convert-flows', {
        flows: extractedFlows,
        targetType: finalDiagramType, // Use chosen type for creative mode, or original selection
        customPrompt: customPrompt,
        layoutDirection: layoutDirection
      });
    });
    
    log('✅ Combined diagram received:', combinedDiagram);
    
    // Generate the combined diagram in FigJam
    hideProgress();
    showProgress('Generating combined diagram in FigJam...');
    
    sendMessage('generate-diagram', { 
      input: combinedDiagram, 
      templateName: 'combined-flow' 
    });
    
    // Reset state and show success
    isCombiningFlows = false;
    hideProgress();
    
    const successMessage = selectedCombineDiagramType === 'creative-mode' 
      ? `Successfully combined ${extractedFlows.length} flows into ${finalDiagramType} (AI-selected)!`
      : `Successfully combined ${extractedFlows.length} flows into ${selectedCombineDiagramType}!`;
    
    showSnackbar(successMessage, 'success');
    
    // Return to diagrams list
    cancelCombineConvert();
    
  } catch (error) {
    hideProgress();
    isCombiningFlows = false;
    log(`❌ Error combining flows: ${error.message}`);
    showSnackbar(`Failed to combine flows: ${error.message}`, 'error');
  }
}

// Make functions globally available for onclick handlers
window.toggleTemplatePrompt = toggleTemplatePrompt;
window.toggleLayoutDirection = toggleLayoutDirection;
window.generateFromTemplate = generateFromTemplate;
window.selectCombineDiagramType = selectCombineDiagramType;
window.toggleCombinePromptAccordion = toggleCombinePromptAccordion;
window.cancelCombineConvert = cancelCombineConvert;
window.generateCombinedDiagram = generateCombinedDiagram;
