# 🔍 DEBUG CHECKLIST - What to Look For

## After Reloading Plugin, Check Debug Console (Right Side)

### ✅ EXPECTED LOG SEQUENCE:

```
Console initialized. Waiting for events...
🚀 ui.js STARTING TO EXECUTE
⚡ DOM already ready, initializing immediately
[10:XX:XX] 🎯 UI initializing - DOM ready
[10:XX:XX] 🎨 Found 3 CSS links
[10:XX:XX] ✅ ui.css link found: ui.css
[10:XX:XX] ✅ .header element found
[10:XX:XX] 🔗 Starting event listener initialization...
[10:XX:XX] 🔗 Attaching event listeners...
[10:XX:XX] 🔍 Element check:
[10:XX:XX]   ✅ clearBtn: found
[10:XX:XX]   ✅ validateBtn: found
[10:XX:XX]   ✅ generateBtn: found
[10:XX:XX]   ✅ exportBtn: found
[10:XX:XX]   ✅ jsonInput: found
[10:XX:XX]   ✅ fileInput: found
[10:XX:XX]   navTabs: 4 tabs found
[10:XX:XX] ✅ All required elements found
[10:XX:XX] 📌 Attaching Clear button...
[10:XX:XX] ✅ Clear button attached
[10:XX:XX] 📌 Attaching Validate button...
[10:XX:XX] ✅ Validate button attached
[10:XX:XX] 📌 Attaching Generate button...
[10:XX:XX] ✅ Generate button attached
[10:XX:XX] 📌 Attaching Export button...
[10:XX:XX] ✅ Export button attached
[10:XX:XX] ✅ Attached 9 event listeners
[10:XX:XX] 📐 Loading templates...
[10:XX:XX] 📤 Sending to plugin: get-templates
[10:XX:XX] ✅ Message sent
[10:XX:XX] ✅ Initialization complete
[10:XX:XX] 📜 ui.js loaded
```

### ❌ IF YOU SEE THIS INSTEAD:

**Case 1: Script not executing**
```
Console initialized. Waiting for events...
(nothing else)
```
→ **Problem**: ui.js not loading at all
→ **Check**: Browser console for errors

**Case 2: Elements not found**
```
...
[10:XX:XX] 🔍 Element check:
[10:XX:XX]   ❌ clearBtn: NOT FOUND
[10:XX:XX]   ❌ validateBtn: NOT FOUND
```
→ **Problem**: HTML structure mismatch
→ **Check**: Element IDs in ui.html vs ui.js

**Case 3: DOM not ready**
```
🚀 ui.js STARTING TO EXECUTE
⏳ Waiting for DOM...
(nothing else)
```
→ **Problem**: DOMContentLoaded never fires
→ **Check**: Script loading order

## Button Click Tests

### Test 1: Clear Button
1. Paste some JSON in textarea
2. Click "Clear"
3. **EXPECT IN DEBUG**:
   ```
   [10:XX:XX] 🗑️ Clear button clicked
   [10:XX:XX] ✅ Input cleared
   ```
4. Textarea should be empty

### Test 2: Validate Button
1. Paste `{"test": "data"}` in textarea
2. Click "Validate JSON"
3. **EXPECT IN DEBUG**:
   ```
   [10:XX:XX] ✔️ Validate button clicked
   [10:XX:XX] 🔍 Validating JSON...
   [10:XX:XX] ✅ JSON is valid
   [10:XX:XX] 📤 Sending to plugin: parse-json
   ```

### Test 3: Generate Button
1. Paste valid JSON
2. Click "Generate Diagram"
3. **EXPECT IN DEBUG**:
   ```
   [10:XX:XX] ⚡ Generate button clicked
   [10:XX:XX] ⚡ Generating diagram...
   [10:XX:XX] 📤 Sending to plugin: generate-diagram
   ```

## Browser Console Check

Open browser DevTools (F12) and check:

1. **Console tab** for:
   - `🚀 ui.js STARTING TO EXECUTE`
   - Any red errors
   - Stack traces

2. **Network tab** for:
   - `ui.js` loaded (200 OK)
   - `ui.css` loaded (200 OK)
   - File sizes match

3. **Elements tab**:
   - Inspect buttons: do they have `onclick` handlers?
   - Check `<textarea id="json-input">` exists
   - Check `<div id="debug-log">` exists

## What to Copy/Paste for Me

Please provide:

1. **Everything from right debug panel** (copy all text)
2. **Browser console output** (any errors in red)
3. **What happens** when you click each button
4. **File input behavior** (does it work?)

## Quick Diagnostic

Try this in browser console:
```javascript
// Check if elements exist
console.log('clearBtn:', document.getElementById('clear-btn'));
console.log('validateBtn:', document.getElementById('validate-btn'));
console.log('generateBtn:', document.getElementById('generate-btn'));

// Check if handlers attached
console.log('clearBtn.onclick:', document.getElementById('clear-btn')?.onclick);

// Try manual click
document.getElementById('clear-btn')?.click();
```

Copy the output!
