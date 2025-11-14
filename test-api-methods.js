const API_KEY = 'crCiP6UYWV3vKzip8KpjE7J0ptSnBrZR3nyqlQnk';
const ENDPOINT = 'https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b';

async function testVariations() {
  const tests = [
    {
      name: 'x-api-key in header',
      headers: { 'x-api-key': API_KEY, 'Content-Type': 'application/json' }
    },
    {
      name: 'API key in query param',
      headers: { 'Content-Type': 'application/json' },
      url: ENDPOINT + '?api_key=' + API_KEY
    },
    {
      name: 'Authorization with API-Key prefix',
      headers: { 'Authorization': 'API-Key ' + API_KEY, 'Content-Type': 'application/json' }
    },
    {
      name: 'Just the endpoint with POST',
      headers: { 'Content-Type': 'application/json' },
      includeKey: false
    }
  ];

  const body = JSON.stringify({
    model: 'Qwen/Qwen3-32B',
    messages: [{ role: 'user', content: 'Hello' }],
    max_tokens: 10
  });

  for (const test of tests) {
    console.log(`\n🧪 Test: ${test.name}`);
    console.log(`   URL: ${test.url || ENDPOINT}`);
    
    try {
      const response = await fetch(test.url || ENDPOINT, {
        method: 'POST',
        headers: test.headers,
        body: body
      });
      
      console.log(`   Status: ${response.status} ${response.statusText}`);
      const text = await response.text();
      console.log(`   Response: ${text.substring(0, 150)}`);
    } catch (error) {
      console.log(`   Error: ${error.message}`);
    }
  }
}

testVariations();
