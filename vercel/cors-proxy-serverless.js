/**
 * Serverless CORS Proxy for Qwen API
 * Deploy to: Vercel, Netlify, or AWS Lambda
 * 
 * This replaces the local Node.js proxy for production deployment
 */

const fetch = require('node-fetch');

const QWEN_API_URL = 'https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b';
const API_KEY = process.env.QWEN_API_KEY || 'crCiP6UYWV3vKzip8KpjE7J0ptSnBrZR3nyqlQnk';

module.exports = async (req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Only allow POST to /v1/chat/completions
  if (req.method !== 'POST' || !req.url.includes('/v1/chat/completions')) {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Extract Bearer token from Authorization header
    const authHeader = req.headers.authorization || '';
    const token = authHeader.replace('Bearer ', '');
    
    console.log('Proxying request to Qwen API...');
    
    // Forward request to Qwen API with x-api-key
    const response = await fetch(`${QWEN_API_URL}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': token || API_KEY
      },
      body: JSON.stringify(req.body),
      timeout: 60000 // 60 second timeout
    });

    console.log('Qwen API response status:', response.status);
    
    const data = await response.json();
    
    // Return response with CORS headers
    return res.status(response.status).json(data);

  } catch (error) {
    console.error('Proxy error:', error);
    return res.status(500).json({ 
      error: 'Proxy error',
      message: error.message,
      stack: error.stack
    });
  }
};
