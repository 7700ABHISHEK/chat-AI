import { connectDB } from "./src/config/db.js";
import User from "./src/models/user.model.js";
import { AIConversation } from "./src/models/aiConversation.model.js";
import { Conversation } from "./src/models/conversation.model.js";
import { Message } from "./src/models/message.model.js";

async function testSetup() {
  try {
    console.log("🔄 Testing MongoDB connection...");
    await connectDB();
    
    console.log("✅ MongoDB connected successfully!");
    
    // Test collections
    const userCount = await User.countDocuments();
    const aiConvCount = await AIConversation.countDocuments();
    const convCount = await Conversation.countDocuments();
    const msgCount = await Message.countDocuments();
    
    console.log("📊 Database Stats:");
    console.log(`  - Users: ${userCount}`);
    console.log(`  - AI Conversations: ${aiConvCount}`);
    console.log(`  - User Conversations: ${convCount}`);
    console.log(`  - Messages: ${msgCount}`);
    
    console.log("✅ All models are working correctly!");
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Setup test failed:", error);
    process.exit(1);
  }
}

testSetup();