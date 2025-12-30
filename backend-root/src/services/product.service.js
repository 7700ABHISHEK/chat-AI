/**
 * Search products from your existing trade data using direct database queries
 * @param {string} query - User search query
 * @param {object} options - Search options
 * @returns {Promise<Array>} - Array of matching products
 */
export async function searchProducts(query, options = {}) {
  const {
    limit = 10,
    mode = null, // Import/Export
    country = null,
    year = null
  } = options;

  try {
    let products = [];

    // Get the products database connection
    const productsDB = global.productsDB;
    if (!productsDB) {
      console.error("❌ Products database not connected");
      return [];
    }

    if (query && query.trim()) {
      // Use direct database collection access
      const collection = productsDB.db.collection('indiantradeportal');
      
      // Primary strategy: Regex search
      const searchCriteria = {
        ProductName: new RegExp(query, 'i')
      };

      if (mode) {
        searchCriteria.Mode = new RegExp(mode, 'i');
      }

      if (year) {
        searchCriteria.Year = year;
      }

      // Search IndianTradePortal
      products = await collection.find(searchCriteria)
        .sort({ Year: -1, DateCreated: -1 })
        .limit(limit)
        .toArray();

      // If we need more results, search MacmapRegulatory
      if (products.length < limit) {
        const macmapCollection = productsDB.db.collection('macmap_regulatory');
        const macmapCriteria = {
          ProductName: new RegExp(query, 'i')
        };

        if (country) {
          macmapCriteria.$or = [
            { ImportingCountry: new RegExp(country, 'i') },
            { ExportingCountry: new RegExp(country, 'i') }
          ];
        }

        const macmapResults = await macmapCollection.find(macmapCriteria)
          .sort({ Year: -1 })
          .limit(limit - products.length)
          .toArray();

        products = [...products, ...macmapResults];
      }

      // If still no results, try HS code search
      if (products.length === 0) {
        const hsCodeCriteria = {
          HsCode: new RegExp(query, 'i')
        };

        if (mode) {
          hsCodeCriteria.Mode = new RegExp(mode, 'i');
        }

        const hsCodeResults = await collection.find(hsCodeCriteria)
          .sort({ Year: -1 })
          .limit(limit)
          .toArray();

        products = hsCodeResults;
      }
    } else {
      // No query, return recent products
      const collection = productsDB.db.collection('indiantradeportal');
      const criteria = {};
      if (mode) {
        criteria.Mode = new RegExp(mode, 'i');
      }

      products = await collection.find(criteria)
        .sort({ Year: -1, DateCreated: -1 })
        .limit(limit)
        .toArray();
    }

    return products;
  } catch (error) {
    console.error("❌ Product search error:", error);
    return [];
  }
}

/**
 * Get products by HS Code using direct database access
 * @param {string} hsCode - HS Code to search for
 * @param {number} limit - Maximum number of results
 * @returns {Promise<Array>} - Array of products with that HS code
 */
export async function getProductsByHsCode(hsCode, limit = 10) {
  try {
    const productsDB = global.productsDB;
    if (!productsDB) return [];

    const collection = productsDB.db.collection('indiantradeportal');
    const products = await collection.find({
      $or: [
        { HsCode: hsCode },
        { HsCode: new RegExp(hsCode, 'i') }
      ]
    })
    .sort({ Year: -1 })
    .limit(limit)
    .toArray();

    return products;
  } catch (error) {
    console.error("❌ HS Code search error:", error);
    return [];
  }
}

/**
 * Get products by mode (Import/Export) using direct database access
 * @param {string} mode - Import or Export
 * @param {number} limit - Maximum number of results
 * @returns {Promise<Array>} - Array of products
 */
export async function getProductsByMode(mode, limit = 10) {
  try {
    const productsDB = global.productsDB;
    if (!productsDB) return [];

    const collection = productsDB.db.collection('indiantradeportal');
    const products = await collection.find({
      Mode: new RegExp(mode, 'i')
    })
    .sort({ Year: -1 })
    .limit(limit)
    .toArray();

    return products;
  } catch (error) {
    console.error("❌ Mode search error:", error);
    return [];
  }
}

/**
 * Format trade products for LLM context
 * @param {Array} products - Array of trade product objects
 * @returns {string} - Formatted product information for LLM
 */
export function formatProductsForLLM(products) {
  if (!products || products.length === 0) {
    return "No trade products found matching the search criteria.";
  }

  const formattedProducts = products.map((product, index) => {
    const source = product.Source || 'Unknown';
    const mode = product.Mode || 'Unknown';
    const year = product.Year || 'Unknown';
    const hsCode = product.HsCode || 'N/A';
    
    // Extract additional info from Data field if available
    let additionalInfo = '';
    if (product.Data && typeof product.Data === 'object') {
      if (product.Data.ImportPolicies && product.Data.ImportPolicies.length > 0) {
        const policy = product.Data.ImportPolicies[0];
        additionalInfo = `\n   - Policy: ${policy.Policy || 'N/A'}`;
        if (policy.Description) {
          additionalInfo += `\n   - Description: ${policy.Description.substring(0, 100)}...`;
        }
      }
    }
    
    return `${index + 1}. **${product.ProductName}**
   - HS Code: ${hsCode}
   - Mode: ${mode}
   - Year: ${year}
   - Source: ${source}${additionalInfo}`;
  }).join('\n\n');

  return `Found ${products.length} trade products:\n\n${formattedProducts}`;
}

/**
 * Extract search intent from user query for trade data
 * @param {string} query - User query
 * @returns {object} - Extracted search parameters
 */
export function extractSearchIntent(query) {
  const lowerQuery = query.toLowerCase();
  
  // Extract mode hints
  let detectedMode = null;
  if (lowerQuery.includes('import') || lowerQuery.includes('importing')) {
    detectedMode = 'Import';
  } else if (lowerQuery.includes('export') || lowerQuery.includes('exporting')) {
    detectedMode = 'Export';
  }

  // Extract year hints
  const yearMatch = lowerQuery.match(/\b(20\d{2})\b/);
  const detectedYear = yearMatch ? parseInt(yearMatch[1]) : null;

  // Extract country hints
  const countries = ['india', 'usa', 'united states', 'china', 'uk', 'germany', 'japan'];
  const detectedCountry = countries.find(country => lowerQuery.includes(country));

  // Extract HS code hints
  const hsCodeMatch = lowerQuery.match(/\b(\d{4,8})\b/);
  const detectedHsCode = hsCodeMatch ? hsCodeMatch[1] : null;

  return {
    mode: detectedMode,
    year: detectedYear,
    country: detectedCountry,
    hsCode: detectedHsCode,
    originalQuery: query
  };
}