/**
 * Test Qwen API connection and response time
 */

const API_KEY = 'crCiP6UYWV3vKzip8KpjE7J0ptSnBrZR3nyqlQnk';
const ENDPOINT_URL = 'https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b';

async function testAPI() {
  console.log('Testing Qwen API connection...');
  console.log('Endpoint:', ENDPOINT_URL);
  
  const requestBody = {
    model: 'Qwen/Qwen3-32B',
    messages: [
      { 
        role: 'system', 
        content: '/no_think\nYou are a helpful assistant. Respond in JSON format.' 
      },
      { 
        role: 'user', 
        content: 'Say hello in JSON format with a "message" field.' 
      }
    ],
    max_tokens: 100,
    temperature: 0.7,
    response_format: { type: 'json_object' }
  };

  const startTime = Date.now();
  
  try {
    console.log('\nSending request...');
    const response = await fetch(ENDPOINT_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    const responseTime = Date.now() - startTime;
    console.log(`Response received in ${responseTime}ms`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ API Error (${response.status}):`, errorText);
      return;
    }

    const result = await response.json();
    console.log('\n✅ API Response:');
    console.log(JSON.stringify(result, null, 2));
    
    if (result.choices && result.choices[0]) {
      console.log('\n✅ Generated content:');
      console.log(result.choices[0].message.content);
    }

  } catch (error) {
    const responseTime = Date.now() - startTime;
    console.error(`\n❌ Error after ${responseTime}ms:`, error.message);
  }
}

testAPI();
