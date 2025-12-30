import { searchProducts, extractSearchIntent, formatProductsForLLM } from './src/services/product.service.js';
import { connectDB } from './src/config/db.js';
import dotenv from 'dotenv';

dotenv.config();

async function testProductSearch() {
  try {
    await connectDB();
    console.log('✅ Connected to MongoDB');

    // Test different search queries
    const testQueries = [
      "t-shirt",
      "sweater", 
      "phone",
      "headphones",
      "shoes",
      "jeans",
      "bag"
    ];

    for (const query of testQueries) {
      console.log(`\n🔍 Testing search for: "${query}"`);
      
      // Extract search intent
      const intent = extractSearchIntent(query);
      console.log('Search intent:', intent);
      
      // Search products
      const results = await searchProducts(query, { limit: 3 });
      console.log(`Found ${results.length} products:`);
      
      if (results.length > 0) {
        results.forEach(product => {
          console.log(`  - ${product.ProductName} (${product.HsCode}) - ${product.Mode}`);
        });
        
        // Test formatting for LLM
        const formatted = formatProductsForLLM(results);
        console.log('Formatted for LLM:', formatted.substring(0, 200) + '...');
      } else {
        console.log('  No products found');
      }
    }

    console.log('\n✅ Test completed');
    
  } catch (error) {
    console.error('❌ Test error:', error);
  }
}

testProductSearch();