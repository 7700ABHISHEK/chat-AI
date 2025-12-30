import { ok, fail } from "../utils/response.js";
import { ollamaGenerate } from "../services/ollama.service.js";
import { AIConversation } from "../models/aiConversation.model.js";
import { searchProducts, extractSearchIntent, formatProductsForLLM } from "../services/product.service.js";

export async function askAI(req, res) {
  try {
    const { prompt } = req.body || {};
    const userId = req.user?.id || req.user?._id;
    const userEmail = req.user?.email;

    if (!prompt || !String(prompt).trim()) {
      return fail(res, 400, "PROMPT_REQUIRED");
    }

    if (!userId || !userEmail) {
      return fail(res, 401, "USER_NOT_AUTHENTICATED");
    }

    const question = String(prompt).trim();
    console.log(`🤖 AI Request from ${userEmail}: ${question}`);

    // Get or create conversation for this user
    let conversation = await AIConversation.findOne({ userId }).sort({ lastActivity: -1 });
    
    if (!conversation) {
      conversation = new AIConversation({
        userId,
        userEmail,
        messages: [],
        title: `AI Chat - ${new Date().toLocaleDateString()}`
      });
    }

    // Add user message to conversation
    conversation.messages.push({
      role: 'user',
      content: question,
      timestamp: new Date()
    });

    // Extract search intent and perform product search
    const searchIntent = extractSearchIntent(question);
    console.log("🔍 Search intent:", searchIntent);

    let productContext = "";
    let searchResults = [];

    // Check if the query seems to be product/trade-related
    const isProductQuery = /\b(product|trade|import|export|hs code|tariff|goods|commodity|item|books|maps|paper|dictionary|dictionaries)\b/i.test(question) ||
                          /\b(find|search|looking for|need|want|show me|tell me about)\b/i.test(question) ||
                          question.length < 50; // Short queries are likely product searches

    if (isProductQuery) {
      console.log("🛍️ Detected trade/product-related query, searching trade data...");
      
      const searchOptions = {
        limit: 5,
        mode: searchIntent.mode,
        country: searchIntent.country,
        year: searchIntent.year
      };

      searchResults = await searchProducts(searchIntent.originalQuery, searchOptions);
      productContext = formatProductsForLLM(searchResults);
      
      console.log(`📦 Found ${searchResults.length} trade products for context`);
    }

    // Build system prompt with product context if available
    let systemPrompt = `You are a helpful AI assistant for an e-commerce platform. 
    You are talking to ${userEmail}. 
    Be concise, clear, accurate, and friendly.`;

    if (productContext && searchResults.length > 0) {
      systemPrompt += `\n\nIMPORTANT: You can ONLY provide information about trade products from our database. Here are the available trade products:

${productContext}

STRICT RULES:
- ONLY mention trade products that are listed above from our database
- DO NOT mention any products, brands, or trade information not in the database above
- If asked about products not in our database, say "We don't currently have that trade product in our database"
- Focus only on the specific trade products, HS codes, and details provided above
- Be helpful in explaining trade policies, import/export information from the database
- Always mention exact HS codes, modes (Import/Export), and years from the database
- DO NOT use your general knowledge about products or trade policies`;
    } else if (isProductQuery) {
      systemPrompt += `\n\nIMPORTANT: The user is asking about trade products, but we don't have any matching products in our database. 
      You MUST respond with: "I searched our trade database but we don't currently have information about [product/trade query] in our database. Please check back later or contact support for more trade information."
      DO NOT provide general information about trade products or policies not in our database.
      DO NOT use your general knowledge about trade or products.`;
    } else {
      systemPrompt += `\n\nFor non-trade questions, provide helpful and informative responses.
      If you don't know something, say so honestly.`;
    }

    // Get response from Ollama with enhanced context
    console.log("🔄 Requesting response from Ollama...");
    const answer = await ollamaGenerate(question, { system: systemPrompt });
    console.log("✅ Ollama response received");

    // Add AI response to conversation
    conversation.messages.push({
      role: 'assistant',
      content: answer,
      timestamp: new Date(),
      metadata: {
        productsFound: searchResults.length,
        searchIntent: searchIntent,
        hasProductContext: !!productContext
      }
    });

    // Update last activity and save
    conversation.lastActivity = new Date();
    await conversation.save();

    console.log(`💾 Conversation saved to MongoDB for user: ${userEmail}`);

    return ok(res, { 
      answer,
      conversationId: conversation._id,
      messageCount: conversation.messages.length,
      productsFound: searchResults.length,
      searchIntent: isProductQuery ? searchIntent : null
    }, "AI_ANSWER");

  } catch (e) {
    console.error("❌ AI Error:", e);
    return fail(res, 500, e.message || "AI_ERROR");
  }
}

// Get conversation history for a user
export async function getConversationHistory(req, res) {
  try {
    const userId = req.user?.id || req.user?._id;
    const userEmail = req.user?.email;

    if (!userId) {
      return fail(res, 401, "USER_NOT_AUTHENTICATED");
    }

    const conversations = await AIConversation.find({ userId })
      .sort({ lastActivity: -1 })
      .limit(10)
      .select('title lastActivity messages');

    return ok(res, { 
      conversations,
      userEmail 
    }, "CONVERSATION_HISTORY");

  } catch (e) {
    console.error("❌ Get History Error:", e);
    return fail(res, 500, e.message || "HISTORY_ERROR");
  }
}

// Create new conversation
export async function createNewConversation(req, res) {
  try {
    const userId = req.user?.id || req.user?._id;
    const userEmail = req.user?.email;

    if (!userId || !userEmail) {
      return fail(res, 401, "USER_NOT_AUTHENTICATED");
    }

    const conversation = new AIConversation({
      userId,
      userEmail,
      messages: [],
      title: `AI Chat - ${new Date().toLocaleDateString()}`
    });

    await conversation.save();

    return ok(res, { 
      conversationId: conversation._id,
      title: conversation.title
    }, "NEW_CONVERSATION_CREATED");

  } catch (e) {
    console.error("❌ Create Conversation Error:", e);
    return fail(res, 500, e.message || "CREATE_CONVERSATION_ERROR");
  }
}
