/**
 * Successful API test with correct auth
 */

const API_KEY = 'crCiP6UYWV3vKzip8KpjE7J0ptSnBrZR3nyqlQnk';
const ENDPOINT_URL = 'https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b';

async function testSuccessful() {
  console.log('Testing x-api-key authentication (WORKING)...\n');
  
  const startTime = Date.now();
  
  const response = await fetch(ENDPOINT_URL, {
    method: 'POST',
    headers: {
      'x-api-key': API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'Qwen/Qwen3-32B',
      messages: [
        { role: 'system', content: 'You are a helpful assistant that analyzes documents.' },
        { role: 'user', content: 'Analyze this text and respond in JSON with a brief summary: "This is a test document about API integration."' }
      ],
      max_tokens: 200,
      temperature: 0.7,
      response_format: { type: 'json_object' }
    })
  });
  
  const elapsed = Date.now() - startTime;
  
  console.log(`✅ Status: ${response.status} ${response.statusText}`);
  console.log(`⏱️  Time: ${elapsed}ms`);
  console.log(`\n📦 Full Response:`);
  
  const data = await response.json();
  console.log(JSON.stringify(data, null, 2));
}

testSuccessful().catch(error => {
  console.error('❌ Error:', error.message);
});
