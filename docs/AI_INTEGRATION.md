# AI Integration Guide - Qwen3-32B

## Overview

This FigJam plugin now includes **AI-powered diagram extraction** using ION's self-hosted **Qwen/Qwen3-32B** model. Upload Word documents, Excel spreadsheets, or text files, and the AI will automatically detect and extract UX diagrams.

---

## Supported File Formats

The AI Extract feature supports the following document formats:

1. **Microsoft Word (.docx)** - Text extraction from Word documents
2. **Microsoft Excel (.xlsx, .xls)** - Processes ALL sheets with tab-separated format
3. **Plain Text (.txt)** - Direct text reading
4. **PDF (.pdf)** - Text extraction from PDF documents ✨ NEW
5. **JSON (.json)** - Direct JSON file analysis ✨ NEW

All files must be under 10MB in size.

## Quick Start

### 1. Add Your API Key

Open `config.ini` and replace `YOUR_API_KEY_HERE` with your actual ION API key:

```ini
[qwen_api]
api_key = your-actual-api-key-here
```

### 2. Load Plugin in FigJam

1. Open FigJam Desktop App
2. Go to **Plugins → Development → Import plugin from manifest**
3. Select `manifest.json` from this project

### 3. Use AI Extraction

1. Click **🤖 AI Extract** tab
2. Upload a document (.docx, .xlsx, .txt)
3. Click **Analyze Document**
4. Select a detected diagram from the list
5. Choose diagram type and review AI prompt
6. Click **Generate Diagram**

---

## Supported Diagram Types

| Type | Icon | Description |
|------|------|-------------|
| **Service Blueprint** | 🔷 | Customer actions, frontstage/backstage processes, support systems |
| **Customer Journey** | 🗺️ | Journey phases with emotions, touchpoints, pain points |
| **User Flow** | 👤 | Step-by-step user paths with decision points |
| **Task Flow** | ✅ | Linear task completion steps |
| **Site Map / IA** | 🏗️ | Hierarchical information architecture |
| **Experience Map** | ✨ | Generic experience across touchpoints |

---

## How It Works

### Workflow

```mermaid
graph LR
    A[Upload Document] --> B[AI Analyzes Content]
    B --> C[Detects Multiple Diagrams]
    C --> D[User Selects Diagram]
    D --> E[AI Extracts Structured JSON]
    E --> F[Generate in FigJam]
```

### 1. Document Upload & Parsing

- **DOCX**: Parsed with `mammoth.js` → extracts raw text
- **Excel**: Parsed with `xlsx` → processes ALL sheets, tab-separated format
- **TXT**: Direct text read

### 2. AI Analysis

AI analyzes document and returns:
- **Diagram type** (service-blueprint, user-flow, etc.)
- **Title** (e.g., "Login Flow", "Checkout Journey")
- **Description** (context summary)
- **Confidence score** (0.0-1.0)

### 3. Diagram Selection

UI shows list of detected diagrams with:
- Type icon
- Descriptive title
- Confidence badge (high ≥ 80%)

### 4. AI Extraction

User selects diagram type → AI uses predefined prompt to extract:
- Structured JSON matching template schema
- Type-specific properties (e.g., emotions for journey maps)

### 5. Diagram Generation

Extracted JSON → Passed to existing diagram generation engine → Created in FigJam

---

## Configuration

### `config.ini` Structure

```ini
[qwen_api]
# ION's Qwen3-32B endpoint
api_key = YOUR_API_KEY_HERE
endpoint_url = https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b
model_name = Qwen/Qwen3-32B
max_tokens = 4096
temperature = 0.7
context_length = 128000

[settings]
# Enable/disable reasoning (add /no_think to system prompt to disable)
enable_reasoning = true

# Auto-detect all diagrams in uploaded documents
auto_detect_all_diagrams = true

# Supported diagram types
supported_diagrams = service-blueprint,customer-journey,user-flow,task-flow,site-map,experience-map
```

### API Configuration

| Parameter | Value | Description |
|-----------|-------|-------------|
| **Model** | Qwen/Qwen3-32B | 32B dense parameters, 128k context |
| **Endpoint** | ION AWS VPC | Self-hosted on Azure (East US) |
| **Framework** | vLLM | High-performance inference |
| **Access** | VPN required | ION internal network only |
| **Authentication** | API Key | Bearer token authentication |

---

## AI Prompts

### How Prompts Work

Each diagram type has a **predefined prompt template** with:

1. **System Prompt**: Defines AI role and expertise
2. **User Prompt**: Specific extraction instructions + JSON schema

### Example: User Flow Prompt

```
System Prompt:
You are a UX designer specializing in user flows. Extract user flow data from documents.

User Prompt:
Analyze the following document and extract a User Flow diagram.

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
        "next": "2"
      }
    ]
  }
}

Document:
{DOCUMENT_CONTENT}
```

### Customizing Prompts

Prompts are **editable in the UI** before generation:
1. Select diagram from list
2. Choose diagram type → prompt auto-loads
3. Edit prompt in text box
4. Click **Generate Diagram**

---

## Network Requirements

⚠️ **IMPORTANT**: Qwen API is only accessible from **ION internal network/VPN**

### Access Checklist

- ✅ Connected to ION VPN
- ✅ Valid API key in `config.ini`
- ✅ Endpoint URL matches ION infrastructure
- ❌ Will NOT work outside ION network

---

## Example Use Cases

### Use Case 1: Interview Transcript → Journey Map

**Document**: `interview_transcript.txt`

```
When I first heard about the product, I was skeptical. I went to the 
website and couldn't find pricing. That was frustrating. Then I signed 
up for a trial and the onboarding was confusing...
```

**AI Output**:

```json
{
  "type": "customer-journey",
  "title": "Product Discovery Journey",
  "data": {
    "phases": [
      {
        "name": "Awareness",
        "actions": ["Heard about product"],
        "thoughts": ["Is this legitimate?"],
        "emotions": ["skeptical"],
        "painPoints": []
      },
      {
        "name": "Research",
        "actions": ["Visited website", "Searched for pricing"],
        "thoughts": ["How much does this cost?"],
        "emotions": ["frustrated"],
        "painPoints": ["Hidden pricing"]
      }
    ]
  }
}
```

### Use Case 2: Requirements Doc → User Flow

**Document**: `login_requirements.docx`

```
The login flow should support email/password and Google SSO. If the 
user forgets their password, they should be able to reset it via email. 
After 3 failed attempts, show CAPTCHA.
```

**AI Output**:

```json
{
  "type": "user-flow",
  "title": "Login and Authentication Flow",
  "data": {
    "userFlow": [
      {"id": "1", "label": "Login Screen", "type": "screen", "next": "2"},
      {"id": "2", "label": "Auth Method?", "type": "decision", "next": "3,4"},
      {"id": "3", "label": "Email/Password", "type": "process", "next": "5"},
      {"id": "4", "label": "Google SSO", "type": "process", "next": "6"}
    ]
  }
}
```

### Use Case 3: Excel User Research → Service Blueprint

**Document**: `service_research.xlsx` (multiple sheets)

- Sheet 1: Customer actions
- Sheet 2: Frontstage interactions
- Sheet 3: Backend processes

**AI**: Analyzes all sheets, extracts structured service blueprint with lanes

---

## Troubleshooting

### "Failed to load config.ini"

**Fix**: Ensure `config.ini` is in project root and contains valid INI format

### "Failed to parse document"

**Fix**: Check file format:
- DOCX: Must be valid Word document (not corrupted)
- Excel: `.xlsx` or `.xls` format
- TXT: UTF-8 encoded

### "Qwen API error (403)"

**Fix**: 
1. Verify API key is correct
2. Check you're connected to ION VPN
3. Confirm endpoint URL matches ION infrastructure

### "No diagrams detected"

**Fix**:
1. Document may not contain UX diagram content
2. Try different diagram type in dropdown
3. Check document has sufficient text content

### "Cannot find name 'mammoth'"

**Fix**: Ensure dependencies are installed:

```bash
npm install
npm run build
```

---

## Security & Privacy

### Data Handling

- **Document content**: Sent to ION self-hosted Qwen API (NOT 3rd party)
- **API calls**: Logged and stored in ION S3 for audit
- **Retention**: Data kept indefinitely per ION policy
- **Access**: Limited to ION internal network (VPN required)

### Compliance

- ✅ GDPR compliant (data in EU)
- ✅ No 3rd party AI vendors
- ✅ Self-hosted infrastructure
- ⚠️ Data may transit through US (see ai_api_doc.md)

### Best Practices

1. **Don't include sensitive client data** in documents without approval
2. **Review AI output** before using in production
3. **Use team-shared API key** (committed to repo)
4. **Report misuse** to cat_ai@iongroup.com

---

## Technical Architecture

### Services

```
src/services/
├── QwenAIService.ts         # Qwen API integration
├── DocumentParserService.ts # DOCX/Excel/TXT parsing
└── ConfigLoaderService.ts   # config.ini loader
```

### Data Flow

```
Document Upload
    ↓
DocumentParserService → Parse file content
    ↓
QwenAIService.analyzeDocument() → Detect diagrams
    ↓
UI displays list → User selects diagram
    ↓
QwenAIService.extractDiagram() → Extract JSON
    ↓
Existing diagram generator → Create in FigJam
```

### Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `mammoth` | ^1.6.0 | DOCX text extraction |
| `xlsx` | ^0.18.5 | Excel file parsing |
| `ini` | ^4.1.1 | Config file parsing |

---

## API Reference

### QwenAIService

```typescript
class QwenAIService {
  constructor(config: QwenConfig)
  
  // Detect all diagrams in document
  async analyzeDocument(documentContent: string): Promise<DiagramDetection[]>
  
  // Extract specific diagram
  async extractDiagram(
    documentContent: string,
    diagramType: string,
    customPrompt?: string
  ): Promise<any>
  
  // Get prompt template
  getPromptTemplate(diagramType: string): PromptTemplate | undefined
}
```

### DocumentParserService

```typescript
class DocumentParserService {
  // Parse file based on extension
  async parseFile(file: File): Promise<ParsedDocument>
  
  // Supported extensions
  getSupportedExtensions(): string[] // ['.docx', '.xlsx', '.xls', '.txt']
}
```

---

## Future Enhancements

- [ ] Multi-language support (detect document language)
- [ ] Batch processing (upload multiple documents)
- [ ] Diagram comparison (A/B testing different prompts)
- [ ] Custom template creation (define your own prompts)
- [ ] Fine-tuned models (trained on ION-specific UX docs)
- [ ] Real-time collaboration (share AI detections with team)

---

## Support

### Questions?

- **AI Infrastructure**: cat_ai@iongroup.com
- **Plugin Issues**: UX Design Team
- **API Access**: cat_ai@iongroup.com

### Resources

- ION AI Community: [Teams Channel](https://teams.microsoft.com/...)
- AI Infrastructure Docs: SharePoint → CAT AI → AI Infrastructure
- Qwen Documentation: `ai_api_doc.md` in this repo

---

**Version**: 1.0.0  
**Last Updated**: November 12, 2025  
**Maintained by**: UX Design Team @ ION
