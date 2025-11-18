#!/usr/bin/env node

/**
 * Build script to create fully self-contained HTML with inlined CSS and JS
 * This ensures the plugin works in Figma's sandboxed iframe environment
 */

const fs = require('fs');
const path = require('path');

// Read the files
const cssContent = fs.readFileSync(path.join(__dirname, 'public/ui.css'), 'utf8');
const jsContent = fs.readFileSync(path.join(__dirname, 'public/ui.js'), 'utf8');
const htmlTemplate = fs.readFileSync(path.join(__dirname, 'public/ui-clean.html'), 'utf8');

// Read and encode the logo as base64
const logoPath = path.join(__dirname, 'jamflow-ai-logo-60.png');
let logoBase64 = '';
if (fs.existsSync(logoPath)) {
  const logoBuffer = fs.readFileSync(logoPath);
  logoBase64 = `data:image/png;base64,${logoBuffer.toString('base64')}`;
}

// Create fully inlined HTML
let inlinedHtml = htmlTemplate
  .replace('<link rel="stylesheet" href="ui.css">', `<style>${cssContent}</style>`)
  .replace('<script src="ui.js"></script>', `<script>${jsContent}</script>`);

// Replace logo src if base64 encoding was successful
if (logoBase64) {
  inlinedHtml = inlinedHtml.replace(
    /src="data:image\/png;base64,[^"]*"/,
    `src="${logoBase64}"`
  );
}

// Write to public/ui.html
fs.writeFileSync(path.join(__dirname, 'public/ui.html'), inlinedHtml, 'utf8');

console.log('✅ Created fully inlined ui.html');
console.log(`   CSS: ${cssContent.length} bytes inlined`);
console.log(`   JS: ${jsContent.length} bytes inlined`);
if (logoBase64) {
  console.log(`   Logo: ${logoBase64.length} bytes embedded`);
}
console.log(`   Total HTML: ${inlinedHtml.length} bytes`);
