import mongoose from "mongoose";
import { env } from "./env.js";

let productsDB = null;

export async function connectDB() {
  mongoose.set("strictQuery", true);

  // Connect to the main database
  await mongoose.connect(env.MONGO_URI, {
    autoIndex: true,
    dbName: env.USERS_DB || "test", // Use test database for users/app data
  });

  console.log("✅ MongoDB connected to:", mongoose.connection.name);

  // Create separate connection for products database
  productsDB = mongoose.createConnection(env.MONGO_URI, {
    autoIndex: true,
    dbName: env.PRODUCTS_DB || "data_extraction",
  });

  await new Promise((resolve, reject) => {
    productsDB.once('open', resolve);
    productsDB.once('error', reject);
  });

  console.log("✅ Products DB connected to:", productsDB.name);

  // Export the products connection for use in product models
  global.productsDB = productsDB;
}

export { productsDB };
