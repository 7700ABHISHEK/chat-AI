import mongoose from "mongoose";

// Schema for your existing indiantradeportal collection
const indianTradePortalSchema = new mongoose.Schema({
  ScraperName: String,
  HsCode: String,
  HsCodeSearched: String,
  ProductName: String,
  Source: String,
  Mode: String, // Import/Export
  Month: String,
  Year: Number,
  Data: mongoose.Schema.Types.Mixed,
  DateCreated: Date,
  DateUpdated: Date
}, {
  collection: 'indiantradeportal' // Use existing collection name
});

// Schema for macmap_regulatory collection
const macmapRegulatorySchema = new mongoose.Schema({
  ScraperName: String,
  HsCode: String,
  HsCode6Digit: String,
  ProductName: String,
  ImportingCountry: String,
  ExportingCountry: String,
  Source: String,
  TargetYear: Number,
  Mode: String,
  Month: String,
  Year: Number,
  Data: mongoose.Schema.Types.Mixed,
  DateCreated: Date,
  DateUpdated: Date
}, {
  collection: 'macmap_regulatory' // Use existing collection name
});

// Create text indexes for search
indianTradePortalSchema.index({
  ProductName: "text",
  HsCode: "text"
});

macmapRegulatorySchema.index({
  ProductName: "text", 
  HsCode: "text"
});

// Keep the old Product model for backward compatibility (but it won't be used)
const productSchema = new mongoose.Schema({
  name: String,
  description: String,
  category: String,
  price: Number
}, { timestamps: true });

let IndianTradePortal, MacmapRegulatory, Product;

export function initializeProductModels(productsDB) {
  if (!IndianTradePortal) {
    IndianTradePortal = productsDB.model('IndianTradePortal', indianTradePortalSchema);
    MacmapRegulatory = productsDB.model('MacmapRegulatory', macmapRegulatorySchema);
    Product = productsDB.model('Product', productSchema);
  }
  return { IndianTradePortal, MacmapRegulatory, Product };
}

export function getProductModels() {
  if (!IndianTradePortal) {
    throw new Error("Product models not initialized. Make sure database is connected.");
  }
  return { IndianTradePortal, MacmapRegulatory, Product };
}

// Export individual getters for backward compatibility
export function getIndianTradePortal() {
  const { IndianTradePortal } = getProductModels();
  return IndianTradePortal;
}

export function getMacmapRegulatory() {
  const { MacmapRegulatory } = getProductModels();
  return MacmapRegulatory;
}

export function getProduct() {
  const { Product } = getProductModels();
  return Product;
}