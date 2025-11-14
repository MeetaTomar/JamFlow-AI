/**
 * Test Qwen API - trying different auth methods
 */

const API_KEY = 'crCiP6UYWV3vKzip8KpjE7J0ptSnBrZR3nyqlQnk';
const ENDPOINT_URL = 'https://vubarsj355-vpce-0e881c3ec15437336.execute-api.eu-west-1.amazonaws.com/qwen3-32b';

async function testAPI() {
  console.log('Testing different auth methods...\n');
  
  // Test 1: x-api-key header (common for AWS API Gateway)
  console.log('Test 1: x-api-key header');
  try {
    const response = await fetch(ENDPOINT_URL, {
      method: 'POST',
      headers: {
        'x-api-key': API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'Qwen/Qwen3-32B',
        messages: [
          { role: 'system', content: 'You are helpful.' },
          { role: 'user', content: 'Say hello in JSON: {"message": "..."}' }
        ],
        max_tokens: 50,
        response_format: { type: 'json_object' }
      })
    });
    
    console.log(`Status: ${response.status}`);
    const text = await response.text();
    console.log(`Response: ${text.substring(0, 200)}\n`);
  } catch (error) {
    console.log(`Error: ${error.message}\n`);
  }

  // Test 2: No auth (public endpoint?)
  console.log('Test 2: No authentication');
  try {
    const response = await fetch(ENDPOINT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'Qwen/Qwen3-32B',
        messages: [
          { role: 'system', content: 'You are helpful.' },
          { role: 'user', content: 'Say hello in JSON: {"message": "..."}' }
        ],
        max_tokens: 50,
        response_format: { type: 'json_object' }
      })
    });
    
    console.log(`Status: ${response.status}`);
    const text = await response.text();
    console.log(`Response: ${text.substring(0, 200)}\n`);
  } catch (error) {
    console.log(`Error: ${error.message}\n`);
  }

  // Test 3: Simple GET to see what the endpoint expects
  console.log('Test 3: GET request (check if endpoint exists)');
  try {
    const response = await fetch(ENDPOINT_URL, {
      method: 'GET',
      headers: {
        'x-api-key': API_KEY
      }
    });
    
    console.log(`Status: ${response.status}`);
    const text = await response.text();
    console.log(`Response: ${text.substring(0, 500)}`);
  } catch (error) {
    console.log(`Error: ${error.message}`);
  }
}

testAPI();
