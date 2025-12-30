import { searchProducts, extractSearchIntent } from './src/services/product.service.js';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function debugProductService() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Test the exact queries from AI
    const testQueries = [
      "Show me t-shirts",
      "t-shirt",
      "I need sweaters for cold weather", 
      "sweater",
      "Do you have phones?",
      "phone",
      "Looking for headphones",
      "headphones"
    ];

    for (const query of testQueries) {
      console.log(`\n🔍 Testing: "${query}"`);
      
      // Extract search intent
      const intent = extractSearchIntent(query);
      console.log('Intent:', intent);
      
      // Test search with different options
      const searchOptions = {
        limit: 5,
        category: intent.category,
        maxPrice: intent.maxPrice,
        inStockOnly: true
      };
      
      console.log('Search options:', searchOptions);
      
      const results = await searchProducts(intent.originalQuery, searchOptions);
      console.log(`Found ${results.length} products`);
      
      if (results.length > 0) {
        results.forEach(p => console.log(`  - ${p.name} (${p.category})`));
      }
    }

    await mongoose.disconnect();
    
  } catch (error) {
    console.error('❌ Debug error:', error);
  }
}

debugProductService();