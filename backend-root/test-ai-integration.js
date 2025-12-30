async function testAIIntegration() {
  const baseURL = 'http://localhost:8080';
  
  // First, let's register/login to get a token
  console.log('🔐 Testing authentication...');
  
  try {
    // Register a test user
    const registerResponse = await fetch(`${baseURL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
      })
    });
    
    let authData;
    if (registerResponse.ok) {
      authData = await registerResponse.json();
      console.log('✅ Registered successfully');
    } else {
      // Try login if registration fails (user might already exist)
      const loginResponse = await fetch(`${baseURL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'password123'
        })
      });
      
      if (loginResponse.ok) {
        authData = await loginResponse.json();
        console.log('✅ Logged in successfully');
      } else {
        throw new Error('Authentication failed');
      }
    }
    
    const token = authData.data.token;
    
    // Test AI queries
    const testQueries = [
      "Show me t-shirts",
      "I need sweaters for cold weather",
      "Do you have phones?",
      "Looking for headphones"
    ];
    
    for (const query of testQueries) {
      console.log(`\n🤖 Testing AI query: "${query}"`);
      
      const aiResponse = await fetch(`${baseURL}/api/ai/ask`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ prompt: query })
      });
      
      if (aiResponse.ok) {
        const result = await aiResponse.json();
        console.log('✅ AI Response received');
        console.log('Products found:', result.data.productsFound);
        console.log('Search intent:', result.data.searchIntent);
        console.log('Answer preview:', result.data.answer.substring(0, 200) + '...');
      } else {
        const error = await aiResponse.text();
        console.log('❌ AI Error:', error);
      }
    }
    
  } catch (error) {
    console.error('❌ Test error:', error);
  }
}

testAIIntegration();