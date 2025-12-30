import mongoose from 'mongoose';
import { Product } from './src/models/product.model.js';
import dotenv from 'dotenv';

dotenv.config();

async function checkSweaters() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    // Check for sweaters
    const sweaters = await Product.find({ 
      $or: [
        { name: /sweater/i },
        { category: /sweater/i },
        { description: /sweater/i },
        { tags: /sweater/i }
      ]
    });
    
    console.log('🔍 Sweaters in database:', sweaters.length);
    sweaters.forEach(s => console.log('- ' + s.name));
    
    // Check all products
    const allProducts = await Product.find({});
    console.log('\n📦 All products in database:');
    allProducts.forEach(p => console.log(`- ${p.name} (${p.category})`));
    
    await mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error);
  }
}

checkSweaters();