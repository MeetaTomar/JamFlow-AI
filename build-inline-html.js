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

// Create fully inlined HTML
const inlinedHtml = htmlTemplate
  .replace('<link rel="stylesheet" href="ui.css">', `<style>${cssContent}</style>`)
  .replace('<script src="ui.js"></script>', `<script>${jsContent}</script>`);

// Write to public/ui.html
fs.writeFileSync(path.join(__dirname, 'public/ui.html'), inlinedHtml, 'utf8');

console.log('✅ Created fully inlined ui.html');
console.log(`   CSS: ${cssContent.length} bytes inlined`);
console.log(`   JS: ${jsContent.length} bytes inlined`);
console.log(`   Total HTML: ${inlinedHtml.length} bytes`);
