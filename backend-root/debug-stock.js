import mongoose from 'mongoose';
import { Product } from './src/models/product.model.js';
import dotenv from 'dotenv';

dotenv.config();

async function debugStock() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Check stock status of all products
    const allProducts = await Product.find({});
    console.log('\n📦 Stock status of all products:');
    allProducts.forEach(p => {
      console.log(`- ${p.name}: inStock=${p.inStock}, stockQuantity=${p.stockQuantity}`);
    });

    // Test search with and without inStockOnly
    console.log('\n🔍 Testing t-shirt search:');
    
    // Without inStockOnly
    const withoutStock = await Product.find({
      $text: { $search: "t-shirt" }
    });
    console.log(`Without inStockOnly filter: ${withoutStock.length} products`);
    
    // With inStockOnly
    const withStock = await Product.find({
      $text: { $search: "t-shirt" },
      inStock: true,
      stockQuantity: { $gt: 0 }
    });
    console.log(`With inStockOnly filter: ${withStock.length} products`);
    
    // Check specific product
    const tshirt = await Product.findOne({ name: /t-shirt/i });
    if (tshirt) {
      console.log(`\nT-shirt details:`);
      console.log(`- inStock: ${tshirt.inStock}`);
      console.log(`- stockQuantity: ${tshirt.stockQuantity}`);
      console.log(`- Passes inStock filter: ${tshirt.inStock === true}`);
      console.log(`- Passes stockQuantity filter: ${tshirt.stockQuantity > 0}`);
    }

    await mongoose.disconnect();
    
  } catch (error) {
    console.error('❌ Debug error:', error);
  }
}

debugStock();