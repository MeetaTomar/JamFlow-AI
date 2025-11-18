#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Read the logo file
const logoPath = path.join(__dirname, 'jamflow-ai-logo.png');
const logoBuffer = fs.readFileSync(logoPath);
const logoBase64 = logoBuffer.toString('base64');
const logoDataUrl = `data:image/png;base64,${logoBase64}`;

// Read the HTML template
const htmlPath = path.join(__dirname, 'public/ui-clean.html');
let htmlContent = fs.readFileSync(htmlPath, 'utf8');

// Replace the logo src
htmlContent = htmlContent.replace(
  'src="jamflow-ai-logo.png"',
  `src="${logoDataUrl}"`
);

// Write back to ui-clean.html
fs.writeFileSync(htmlPath, htmlContent, 'utf8');

console.log('✅ Logo embedded in ui-clean.html');
console.log(`   Logo size: ${logoBuffer.length} bytes`);
console.log(`   Base64 size: ${logoBase64.length} bytes`);
console.log(`   Data URL size: ${logoDataUrl.length} bytes`);
