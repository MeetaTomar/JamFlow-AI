# Swim-Lane Diagram Guide (Service Blueprint)

## Overview
The FigJam JSON Diagram Builder creates **authentic Service Blueprint diagrams** using FigJam sections as horizontal swim lanes aligned to vertical phase columns, following Nielsen Norman Group standards.

## Correct Structure

### Visual Layout
```
                Phase 0    Phase 1    Phase 2    Phase 3    Phase 4
┌─────────────────────────────────────────────────────────────────┐
│ TOUCHPOINTS │  Ad      │ Website  │ Product  │ Checkout │ Email │
│             │          │          │  Page    │          │       │
└─────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────┐
│ CUSTOMER    │  See Ad  │ Browse   │ Select   │ Purchase │ Track │
│ ACTIONS     │          │ Products │ Product  │          │       │
└─────────────────────────────────────────────────────────────────┘
━━━━━━━━━━━━━━━━ LINE OF INTERACTION ━━━━━━━━━━━━━━━━━━━━━━━━━━━
┌─────────────────────────────────────────────────────────────────┐
│ FRONTSTAGE  │ Display  │ Live     │ Show     │ Order    │ Send  │
│ ACTIONS     │ Ad       │ Chat     │ Recommend│ Confirm  │ Track │
└─────────────────────────────────────────────────────────────────┘
━━━━━━━━━━━━━━━━ LINE OF VISIBILITY ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
┌─────────────────────────────────────────────────────────────────┐
│ BACKSTAGE   │ Target   │ Track    │ Check    │ Process  │ Pack  │
│ ACTIONS     │ Audience │ Activity │ Stock    │ Payment  │ Order │
└─────────────────────────────────────────────────────────────────┘
━━━━━━━━━━━━ LINE OF INTERNAL INTERACTION ━━━━━━━━━━━━━━━━━━━━━━
┌─────────────────────────────────────────────────────────────────┐
│ SUPPORT     │ Marketing│ Analytics│ Inventory│ Payment  │ Warehouse│
│ PROCESSES   │ Platform │ System   │ Database │ Gateway  │ System  │
└─────────────────────────────────────────────────────────────────┘

Arrows/Connections:
→ Horizontal (within section): Sequential actions by same actor
↓ Vertical (cross section): Interactions/touchpoints between actors
```

## Key Principles

### 1. Sections = Actors/Layers (Horizontal Bands)
Each **FigJam Section** represents one actor or layer:
- **Touchpoints** - Customer-facing touchpoints (top)
- **Customer Actions** - What the customer does
- **Frontstage Actions** - Visible employee/system actions
- **Backstage Actions** - Behind-the-scenes employee actions
- **Support Processes** - Systems and infrastructure (bottom)

### 2. Phases = Time Columns (Vertical Alignment)
**Phases** are vertical columns representing time progression:
- Phase 0: Awareness
- Phase 1: Browse
- Phase 2: Select
- Phase 3: Purchase
- Phase 4: Fulfillment
- Phase 5: Delivery

All nodes in the same phase align vertically across sections.

### 3. Nodes = Steps/Actions (Grid Positions)
Each node is positioned at the intersection of:
- **X-axis (horizontal)**: Phase number
- **Y-axis (vertical)**: Section/Actor

**Multiple nodes per phase**: You can have multiple touchpoints or steps in the same phase column.

### 4. Separation Lines
Lines drawn between specific sections:
- **Line of Interaction** - Between Customer and Frontstage (customer-visible interactions)
- **Line of Visibility** - Between Frontstage and Backstage (internal/external boundary)
- **Line of Internal Interaction** - Between Backstage and Processes (employee/system boundary)

## JSON Structure

### Required Properties
```json
{
  "flow": [
    {
      "id": "unique_id",
      "label": "[SectionName] Action Description",
      "type": "start|process|decision|end",
      "phase": 0,  // Phase number (column)
      "next": "next_id" // or ["id1", "id2"] or {"label": "id"}
    }
  ]
}
```

### Section Names (Case-Insensitive)
- `[Touchpoints]` or `[Touchpoint]`
- `[Customer]`
- `[Frontstage]` or `[FRONTSTAGE]`
- `[Backstage]` or `[BACKSTAGE]`
- `[Process]` or `[Support]` or `[PROCESS]`

### Example Node
```json
{
  "id": "cust_browse",
  "label": "[Customer] Browse Products",
  "type": "process",
  "phase": 1,
  "next": "front_chat"
}
```

## Complete Example

```json
{
  "flow": [
    // Phase 0: Awareness
    {
      "id": "touch_0",
      "label": "[Touchpoints] Social Media Ad",
      "type": "process",
      "phase": 0,
      "next": "cust_0"
    },
    {
      "id": "cust_0",
      "label": "[Customer] See Advertisement",
      "type": "start",
      "phase": 0,
      "next": "front_0"
    },
    {
      "id": "front_0",
      "label": "[Frontstage] Display Ad",
      "type": "process",
      "phase": 0,
      "next": "back_0"
    },
    {
      "id": "back_0",
      "label": "[Backstage] Target Audience",
      "type": "process",
      "phase": 0,
      "next": "proc_0"
    },
    {
      "id": "proc_0",
      "label": "[Process] Marketing Platform",
      "type": "process",
      "phase": 0,
      "next": "cust_1"
    },
    
    // Phase 1: Browse
    {
      "id": "touch_1",
      "label": "[Touchpoints] Website",
      "type": "process",
      "phase": 1,
      "next": null
    },
    {
      "id": "cust_1",
      "label": "[Customer] Browse Products",
      "type": "process",
      "phase": 1,
      "next": "front_1"
    },
    {
      "id": "front_1",
      "label": "[Frontstage] Live Chat",
      "type": "process",
      "phase": 1,
      "next": "back_1"
    },
    {
      "id": "back_1",
      "label": "[Backstage] Track Activity",
      "type": "process",
      "phase": 1,
      "next": "proc_1"
    },
    {
      "id": "proc_1",
      "label": "[Process] Analytics System",
      "type": "process",
      "phase": 1,
      "next": null
    }
    // ... more phases
  ]
}
```

## How It Works

### 1. Detection
Plugin detects swim-lane diagrams by checking for section markers: `[Customer]`, `[Frontstage]`, etc.

### 2. Parsing
- Extracts section name from `[SectionName]` in label
- Reads `phase` property to determine column position
- Groups nodes by section

### 3. Section Ordering
Sections are automatically ordered top-to-bottom:
1. Touchpoints
2. Customer
3. Frontstage (with Line of Interaction above)
4. Backstage (with Line of Visibility above)
5. Process (with Line of Internal Interaction above)

### 4. Rendering
- Creates FigJam Section for each actor (horizontal band)
- Positions nodes at `(phase × 280px, section_y)`
- Draws separation lines between specific sections
- Creates connectors based on `next` property

### 5. Multiple Nodes Per Phase
If multiple nodes share the same phase in one section:
```json
[
  {"id": "a", "label": "[Customer] Action A", "phase": 1},
  {"id": "b", "label": "[Customer] Action B", "phase": 1}
]
```
They stack vertically with 60px spacing within that phase column.

## Section Colors

| Section | Color | RGB |
|---------|-------|-----|
| Touchpoints | Light Purple | (0.9, 0.85, 1.0) |
| Customer | Light Blue | (0.7, 0.85, 1.0) |
| Frontstage | Light Green | (0.7, 1.0, 0.8) |
| Backstage | Light Yellow | (1.0, 0.9, 0.6) |
| Process | Light Red | (1.0, 0.8, 0.8) |

## Connections

### Within Section (Horizontal)
Shows sequential flow within an actor:
```json
{
  "id": "cust_1",
  "label": "[Customer] Browse",
  "phase": 1,
  "next": "cust_2"  // Next customer action
}
```

### Cross Section (Vertical)
Shows touchpoints/interactions between actors:
```json
{
  "id": "cust_3",
  "label": "[Customer] Purchase",
  "phase": 3,
  "next": "front_3"  // Triggers frontstage action
}
```

### Decision Points
```json
{
  "id": "decision_1",
  "label": "[Customer] Choose Option",
  "type": "decision",
  "phase": 2,
  "next": {
    "Option A": "path_a",
    "Option B": "path_b"
  }
}
```

## Tips for Creating Service Blueprints

1. **Start with Customer Journey** - Map customer actions first (Phase 0 → Phase N)
2. **Add Touchpoints** - What does customer interact with at each phase?
3. **Map Frontstage** - What visible actions support each customer action?
4. **Detail Backstage** - What behind-the-scenes work happens?
5. **Document Processes** - What systems/infrastructure enable this?
6. **Connect Vertically** - Show touchpoints between layers
7. **Connect Horizontally** - Show sequential flow within layers

## Layout Parameters

```typescript
PHASE_WIDTH = 280px          // Width of each phase column
NODE_SPACING = 60px          // Vertical spacing for multiple nodes in same phase
SECTION_HEIGHT = 180px       // Height of each section
SECTION_SPACING = 10px       // Gap between sections
SEPARATOR_LINE_SPACING = 15px // Space for separation lines
```

## Future Enhancements

- [ ] Phase header labels above diagram
- [ ] Emotion indicators per phase
- [ ] Time duration labels
- [ ] Pain point markers
- [ ] Customizable phase widths
- [ ] Export to other formats

---

**Need Help?** Load the "Service Blueprint" template to see a complete working example!
- `[Customer]` - Customer actions lane
- `[Frontstage]` - Frontstage employee actions
- `[Backstage]` - Backstage employee actions
- `[Process]` - Support processes/systems
- `[PHASE]` - Phase actions
- `[💭]` - Thoughts lane
- `[😊]` `[😅]` `[🤔]` `[😍]` `[😟]` - Emotion lanes
- `[✅]` `[❌]` - Outcome lanes

If **30% or more** of nodes have lane markers, the diagram renders as a swim-lane layout instead of a traditional flowchart.

## Swim-Lane Layout

### Visual Structure
```
┌─────────────────────────────────────────────────────────┐
│ [Customer Lane]     │  Phase 1  │  Phase 2  │  Phase 3  │
├─────────────────────────────────────────────────────────┤
│ [Frontstage Lane]   │  Phase 1  │  Phase 2  │  Phase 3  │
├─────────────────────────────────────────────────────────┤
│ [Backstage Lane]    │  Phase 1  │  Phase 2  │  Phase 3  │
├─────────────────────────────────────────────────────────┤
│ [Process Lane]      │  Phase 1  │  Phase 2  │  Phase 3  │
└─────────────────────────────────────────────────────────┘
```

### Layout Parameters
- **Phase Width**: 300px
- **Phase Spacing**: 50px between phases
- **Lane Height**: 200px
- **Lane Spacing**: 20px between lanes
- **Section Padding**: 40px inside each section

## Template Examples

### 1. Service Blueprint
Based on Nielsen Norman Group standards with 4 swim lanes:

```json
{
  "flow": [
    // Phase 1: Browse
    { "id": "cust_browse", "label": "[Customer] Browse Website", "type": "start", "next": "front_assist" },
    { "id": "front_assist", "label": "[Frontstage] Live Chat Available", "type": "process", "next": "back_track" },
    { "id": "back_track", "label": "[Backstage] Track User Activity", "type": "process", "next": "proc_analytics" },
    { "id": "proc_analytics", "label": "[Process] Analytics System", "type": "process", "next": "cust_select" },
    
    // Phase 2: Select
    { "id": "cust_select", "label": "[Customer] Select Product", "type": "process", "next": "front_recommend" },
    // ... and so on
  ]
}
```

**Lanes**:
1. **Customer** - Customer-facing actions (blue)
2. **Frontstage** - Visible employee actions (green)
3. **Backstage** - Behind-the-scenes actions (yellow)
4. **Process** - Support systems (red)

**Connections**: Flow across lanes showing touchpoint interactions

### 2. Customer Journey Map
Based on NN/g journey mapping with phases, actions, thoughts, emotions:

```json
{
  "flow": [
    // Phase 1: Awareness
    { "id": "aware_phase", "label": "[PHASE] Awareness", "type": "start", "next": "aware_action" },
    { "id": "aware_action", "label": "[PHASE] See Ad/Recommendation", "type": "process", "next": "aware_think" },
    { "id": "aware_think", "label": "[💭] \"Looks interesting\"", "type": "process", "next": "aware_emotion" },
    { "id": "aware_emotion", "label": "[😊] Curious", "type": "process", "next": "consider_phase" },
    // ... and so on
  ]
}
```

**Lanes**:
1. **PHASE** - Phase markers and actions (purple)
2. **💭** - User thoughts (light yellow)
3. **😊/🤔/😅/😍** - Emotions (color-coded by emotion)

### 3. Experience Map
Generic human behavior mapping (product-agnostic):

```json
{
  "flow": [
    { "id": "disc_phase", "label": "[PHASE] Discover Need", "type": "start", "next": "disc_action" },
    { "id": "disc_action", "label": "[PHASE] Realize Problem", "type": "process", "next": "disc_emotion" },
    { "id": "disc_emotion", "label": "[😟] Frustrated", "type": "process", "next": "research_phase" },
    // ... and so on
  ]
}
```

## Lane Colors

Each lane type has a distinctive color for visual clarity:

| Lane Type | Color | RGB |
|-----------|-------|-----|
| Customer | Blue | (0.4, 0.7, 1.0) |
| Frontstage | Green | (0.5, 0.9, 0.6) |
| Backstage | Yellow | (1.0, 0.8, 0.4) |
| Process | Red | (0.9, 0.6, 0.6) |
| PHASE | Purple | (0.8, 0.8, 0.9) |
| 💭 (Thoughts) | Light Yellow | (0.9, 0.9, 0.7) |
| 😊 (Happy) | Light Green | (0.7, 1.0, 0.7) |
| 😅 (Anxious) | Light Orange | (1.0, 0.9, 0.6) |
| 🤔 (Uncertain) | Light Purple | (0.8, 0.8, 1.0) |
| 😍 (Delighted) | Pink | (1.0, 0.7, 0.8) |
| 😟 (Frustrated) | Light Red | (0.9, 0.7, 0.7) |
| ✅ (Success) | Bright Green | (0.6, 1.0, 0.6) |
| ❌ (Failure) | Bright Red | (1.0, 0.6, 0.6) |

## Creating Custom Swim-Lane Diagrams

### Step 1: Define Your Lanes
Choose lane markers that represent your diagram structure:
- Use `[LaneName]` format at the start of labels
- Be consistent with lane naming

### Step 2: Organize by Phases
Structure nodes so each lane progresses through the same phases:
```
Phase 1:
  [Lane1] Action 1
  [Lane2] Action 1
  [Lane3] Action 1

Phase 2:
  [Lane1] Action 2
  [Lane2] Action 2
  [Lane3] Action 2
```

### Step 3: Connect Across Lanes
Use `"next"` to show:
- Sequential flow within a lane
- Interactions between lanes
- Decision points with multiple paths

### Example Structure
```json
{
  "flow": [
    // Phase 1
    { "id": "a1", "label": "[Lane1] Step 1", "type": "start", "next": "b1" },
    { "id": "b1", "label": "[Lane2] Step 1", "type": "process", "next": "c1" },
    { "id": "c1", "label": "[Lane3] Step 1", "type": "process", "next": "a2" },
    
    // Phase 2
    { "id": "a2", "label": "[Lane1] Step 2", "type": "process", "next": "b2" },
    { "id": "b2", "label": "[Lane2] Step 2", "type": "process", "next": "c2" },
    { "id": "c2", "label": "[Lane3] Step 2", "type": "end", "next": null }
  ]
}
```

## FigJam Sections

Each swim lane is rendered as a **FigJam Section**:
- **Background color** indicates lane type
- **Section name** shows lane label
- **Nodes inside** positioned horizontally by phase
- **Connectors** show flow between nodes across sections

## Benefits vs. Flowchart Layout

### Flowchart (Vertical)
✅ Good for: Sequential processes, decision trees, task flows
❌ Poor for: Multi-actor interactions, parallel activities, touchpoints

### Swim-Lane (Horizontal)
✅ Good for: Service blueprints, journey maps, multi-stakeholder processes
✅ Shows: Parallel activities, touchpoints, handoffs between lanes
✅ NN/g Authentic: Matches professional UX mapping standards

## Tips for Best Results

1. **Use consistent lane markers** - Same format for all nodes
2. **Group by phase** - Organize nodes sequentially within each lane
3. **Connect meaningfully** - Show touchpoints and handoffs
4. **Limit lanes** - 3-5 lanes is optimal for readability
5. **Label clearly** - Remove lane marker from display with clean text
6. **Test with templates** - Try Service Blueprint or Journey Map first

## Templates Available

All templates are pre-built with proper swim-lane structure:
- ✅ **Service Blueprint** - 4 lanes (Customer, Frontstage, Backstage, Process)
- ✅ **Customer Journey** - Multi-lane with phases, thoughts, emotions
- ✅ **Experience Map** - Generic human behavior phases
- ✅ **User Flow** - Traditional flowchart (not swim-lane)
- ✅ **Task Flow** - Linear process flowchart
- ✅ **Site Map** - Hierarchical flowchart

## Technical Details

### Detection Algorithm
```typescript
function detectSwimLanes(flow: any[]): boolean {
  const lanePattern = /^\[(Customer|Frontstage|Backstage|Process|PHASE|💭|😊|😅|🤔|😍|😟|✅|❌)\]/i;
  const nodesWithLanes = flow.filter(step => 
    step.label && lanePattern.test(step.label)
  ).length;
  return nodesWithLanes >= flow.length * 0.3; // 30% threshold
}
```

### Parsing Algorithm
```typescript
function parseSwimLaneData(flow: any[]) {
  // Extract lane name from [LaneName] marker
  // Group nodes by lane
  // Assign sequential phase positions within each lane
  // Return lanes map and max phase count
}
```

### Rendering
- Creates FigJam sections for each lane
- Positions nodes in grid: `x = phase * (width + spacing)`
- Sets section colors based on lane type
- Creates connectors between nodes
- Selects all and zooms to fit

## Future Enhancements

Potential additions:
- [ ] Separation lines between lanes (Line of Interaction, Line of Visibility)
- [ ] Phase headers above all lanes
- [ ] Evidence layer (props/places)
- [ ] Time axis below
- [ ] Pain point markers
- [ ] Touchpoint indicators
- [ ] Custom lane colors in JSON
- [ ] Nested lanes (sub-processes)

---

**Need Help?** Check the built-in templates for examples or refer to Nielsen Norman Group articles on UX mapping methodologies.
