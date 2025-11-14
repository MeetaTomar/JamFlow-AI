/**
 * CORS Proxy Server for Qwen API
 * 
 * This proxy server runs locally and forwards requests to the Qwen APISIX gateway,
 * adding the necessary CORS headers that the gateway currently lacks.
 * 
 * Usage:
 *   node cors-proxy.js
 * 
 * The server will run on http://localhost:3000
 */

const http = require('http');
const https = require('https');
const url = require('url');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const QWEN_API_URL = 'https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b';

// Note: AWS API Gateway uses standard AWS certificates, no custom CA needed
// ION CA certificate only needed for internal APISIX endpoints

const server = http.createServer((req, res) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Access-Control-Max-Age': '86400',
    });
    res.end();
    return;
  }

  // Only handle POST requests to /v1/chat/completions
  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Method not allowed. Use POST.' }));
    return;
  }

  console.log(`[${new Date().toISOString()}] Proxying request to Qwen API...`);

  // Collect request body
  let body = '';
  req.on('data', chunk => {
    body += chunk.toString();
  });

  req.on('end', () => {
    // Parse the Qwen API URL
    const apiUrl = url.parse(QWEN_API_URL);
    
    // Extract Authorization header from incoming request
    const authHeader = req.headers['authorization'];
    
    if (!authHeader) {
      res.writeHead(401, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      });
      res.end(JSON.stringify({ error: 'Missing Authorization header' }));
      return;
    }

    // Extract the API key from Bearer token
    const apiKey = authHeader.replace('Bearer ', '');

    // Prepare the request to Qwen API (AWS API Gateway uses x-api-key)
    const options = {
      hostname: apiUrl.hostname,
      port: 443,
      path: apiUrl.path + '/v1/chat/completions',
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
      },
      // AWS API Gateway uses standard certificates, no custom CA needed
    };

    // Forward request to Qwen API
    const proxyReq = https.request(options, (proxyRes) => {
      console.log(`[${new Date().toISOString()}] Qwen API responded with status: ${proxyRes.statusCode}`);

      // Collect response from Qwen API
      let responseBody = '';
      proxyRes.on('data', chunk => {
        responseBody += chunk.toString();
      });

      proxyRes.on('end', () => {
        // Log response for debugging
        console.log(`[${new Date().toISOString()}] Response body (first 500 chars):`, responseBody.substring(0, 500));
        
        // Send response back to Figma plugin with CORS headers
        res.writeHead(proxyRes.statusCode, {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Authorization, Content-Type',
        });
        res.end(responseBody);
      });
    });

    proxyReq.on('error', (error) => {
      console.error(`[${new Date().toISOString()}] Error proxying request:`, error.message);
      res.writeHead(500, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      });
      res.end(JSON.stringify({ 
        error: 'Proxy error', 
        message: error.message,
        hint: 'Make sure you are connected to ION VPN'
      }));
    });

    // Send the request body
    proxyReq.write(body);
    proxyReq.end();
  });
});

server.listen(PORT, () => {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║         Qwen API CORS Proxy Server - Running                  ║');
  console.log('╚════════════════════════════════════════════════════════════════╝');
  console.log('');
  console.log(`  ✅ Local proxy: http://localhost:${PORT}/v1/chat/completions`);
  console.log(`  ➡️  Forwarding to: ${QWEN_API_URL}`);
  console.log('');
  console.log('  📋 CORS headers will be added automatically');
  console.log('  🔐 Make sure you are connected to ION VPN');
  console.log('');
  console.log('  To stop: Press Ctrl+C');
  console.log('');
  console.log('════════════════════════════════════════════════════════════════');
  console.log('');
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n🛑 Shutting down proxy server...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});
