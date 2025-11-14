const API_KEY = 'crCiP6UYWV3vKzip8KpjE7J0ptSnBrZR3nyqlQnk';
const ENDPOINT = 'https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b';

async function testAuthMethods() {
  const methods = [
    { name: 'x-api-key', headers: { 'x-api-key': API_KEY } },
    { name: 'X-API-Key', headers: { 'X-API-Key': API_KEY } },
    { name: 'api-key', headers: { 'api-key': API_KEY } },
    { name: 'apikey', headers: { 'apikey': API_KEY } },
    { name: 'Authorization: ApiKey', headers: { 'Authorization': `ApiKey ${API_KEY}` } },
    { name: 'Authorization: Token', headers: { 'Authorization': `Token ${API_KEY}` } }
  ];

  const body = JSON.stringify({
    model: 'Qwen/Qwen3-32B',
    messages: [{ role: 'user', content: 'Hello' }],
    max_tokens: 5
  });

  for (const method of methods) {
    try {
      const headers = { ...method.headers, 'Content-Type': 'application/json' };
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers,
        body
      });
      
      const text = await response.text();
      console.log(`${method.name}: ${response.status} - ${text.substring(0, 100)}`);
      
      if (response.status !== 403) {
        console.log(`\n✅ SUCCESS WITH: ${method.name}`);
        console.log(`Full response: ${text}`);
        break;
      }
    } catch (error) {
      console.log(`${method.name}: ERROR - ${error.message}`);
    }
  }
}

testAuthMethods();
