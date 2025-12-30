import mongoose from 'mongoose';
import { Product } from './src/models/product.model.js';
import dotenv from 'dotenv';

dotenv.config();

async function debugSearch() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Check if products exist
    const allProducts = await Product.find({});
    console.log(`\n📦 Total products in database: ${allProducts.length}`);
    
    // Test different search methods
    console.log('\n🔍 Testing different search methods:');
    
    // 1. Simple text search
    console.log('\n1. Text search for "t-shirt":');
    const textSearch = await Product.find({ $text: { $search: "t-shirt" } });
    console.log(`Found ${textSearch.length} products with text search`);
    
    // 2. Regex search on name
    console.log('\n2. Regex search on name for "t-shirt":');
    const regexSearch = await Product.find({ name: /t-shirt/i });
    console.log(`Found ${regexSearch.length} products with regex search`);
    regexSearch.forEach(p => console.log(`  - ${p.name}`));
    
    // 3. Category search
    console.log('\n3. Category search for "clothing":');
    const categorySearch = await Product.find({ category: /clothing/i });
    console.log(`Found ${categorySearch.length} products in clothing category`);
    categorySearch.forEach(p => console.log(`  - ${p.name} (${p.category})`));
    
    // 4. Check indexes
    console.log('\n4. Checking indexes:');
    const indexes = await Product.collection.getIndexes();
    console.log('Available indexes:', Object.keys(indexes));
    
    // 5. Test the exact search function
    console.log('\n5. Testing exact search function:');
    const searchCriteria = {
      $text: { $search: "t-shirt" }
    };
    
    console.log('Search criteria:', searchCriteria);
    const results = await Product.find(searchCriteria).lean();
    console.log(`Results: ${results.length}`);
    
    await mongoose.disconnect();
    
  } catch (error) {
    console.error('❌ Debug error:', error);
  }
}

debugSearch();