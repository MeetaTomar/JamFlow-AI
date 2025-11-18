# Qwen in Production - Self-Sufficient Setup

## The Problem
- Figma plugins run in the browser (no Node.js)
- Browsers block cross-origin requests (CORS)
- AWS API Gateway doesn't have CORS enabled
- **Cannot run `cors-proxy.js` locally when plugin is published**

## The Solution
Deploy the CORS proxy to a cloud service so it runs 24/7 and is accessible from anywhere.

---

## Option 1: Deploy to Vercel (Easiest - Recommended)

### Step 1: Prepare the Proxy for Vercel

Create `api/proxy.js`:
```javascript
// Vercel serverless function
const https = require('https');

const QWEN_API_URL = 'https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b';

module.exports = async (req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authHeader = req.headers.authorization || '';
  const apiKey = authHeader.replace('Bearer ', '');

  const options = {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'Content-Type': 'application/json'
    }
  };

  return new Promise((resolve) => {
    const proxyReq = https.request(QWEN_API_URL + '/v1/chat/completions', options, (proxyRes) => {
      let data = '';
      proxyRes.on('data', chunk => data += chunk);
      proxyRes.on('end', () => {
        res.status(proxyRes.statusCode).json(JSON.parse(data));
        resolve();
      });
    });

    proxyReq.on('error', (error) => {
      res.status(500).json({ error: error.message });
      resolve();
    });

    proxyReq.write(JSON.stringify(req.body));
    proxyReq.end();
  });
};
```

### Step 2: Deploy to Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod

# You'll get a URL like: https://your-project.vercel.app
```

### Step 3: Update Production Config
```ini
[qwen_api]
endpoint_url = https://your-project.vercel.app/api/proxy
```

---

## Option 2: Deploy to AWS Lambda + API Gateway

### Step 1: Create Lambda Function
1. Go to AWS Lambda Console
2. Create new function: `qwen-cors-proxy`
3. Runtime: Node.js 18.x
4. Code:
```javascript
const https = require('https');

const QWEN_API_URL = 'https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b';

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  const apiKey = event.headers.Authorization?.replace('Bearer ', '') || '';
  const body = JSON.parse(event.body);

  return new Promise((resolve) => {
    const options = {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json'
      }
    };

    const req = https.request(QWEN_API_URL + '/v1/chat/completions', options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers,
          body: data
        });
      });
    });

    req.on('error', (error) => {
      resolve({
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: error.message })
      });
    });

    req.write(JSON.stringify(body));
    req.end();
  });
};
```

### Step 2: Create API Gateway
1. Create HTTP API
2. Add route: `POST /v1/chat/completions`
3. Integration: Lambda function
4. Deploy
5. Get URL: `https://xyz.execute-api.region.amazonaws.com`

### Step 3: Update Config
```ini
[qwen_api]
endpoint_url = https://xyz.execute-api.region.amazonaws.com/v1/chat/completions
```

---

## Option 3: Request IT to Enable CORS on AWS API Gateway

Contact ION IT team to add CORS headers to the existing endpoint:
```
https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b
```

Required headers:
- `Access-Control-Allow-Origin: *`
- `Access-Control-Allow-Methods: POST, OPTIONS`
- `Access-Control-Allow-Headers: Authorization, Content-Type, x-api-key`

If approved, update config:
```ini
[qwen_api]
endpoint_url = https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b/v1/chat/completions
```

---

## Option 4: Use Gemini Instead (Current Production Setup)

The easiest option - Gemini already has CORS support:
```ini
[api]
provider = gemini

[gemini_api]
endpoint_url = https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent
# No proxy needed!
```

---

## Comparison

| Option | Pros | Cons |
|--------|------|------|
| **Vercel** | Free, easy, fast deployment | ION team needs Vercel account |
| **AWS Lambda** | In ION infrastructure, full control | More setup, requires AWS permissions |
| **CORS on Gateway** | No proxy needed, simplest | Requires IT approval, may take time |
| **Gemini** | Already working, self-sufficient | Different AI model |

---

## Recommended Approach

**For now (Development):**
- Use Qwen with local proxy: `npm start`

**For production:**
1. **Short-term**: Use Gemini (already configured in `config.prod.ini`)
2. **Long-term**: Request IT to enable CORS on AWS Gateway OR deploy Vercel proxy

---

## Current Status

✅ **Development**: Qwen works with local proxy  
✅ **Production**: Gemini works without proxy  
⏳ **Production with Qwen**: Need cloud proxy OR CORS on AWS

To switch production to Qwen, you need to complete one of the deployment options above.
