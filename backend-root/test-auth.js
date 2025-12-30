async function testAuth() {
  const baseURL = 'http://localhost:8080';
  
  try {
    console.log('🔐 Testing authentication...');
    
    // Test registration
    const registerResponse = await fetch(`${baseURL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
      })
    });
    
    if (registerResponse.ok) {
      const registerData = await registerResponse.json();
      console.log('✅ Registration successful');
      console.log('Token:', registerData.data.token.substring(0, 20) + '...');
    } else {
      const registerError = await registerResponse.text();
      console.log('⚠️ Registration failed (might already exist):', registerError);
      
      // Try login instead
      console.log('🔄 Trying login...');
      const loginResponse = await fetch(`${baseURL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'password123'
        })
      });
      
      if (loginResponse.ok) {
        const loginData = await loginResponse.json();
        console.log('✅ Login successful');
        console.log('Token:', loginData.data.token.substring(0, 20) + '...');
        console.log('User:', loginData.data.user);
      } else {
        const loginError = await loginResponse.text();
        console.log('❌ Login failed:', loginError);
      }
    }
    
  } catch (error) {
    console.error('❌ Test error:', error);
  }
}

testAuth();