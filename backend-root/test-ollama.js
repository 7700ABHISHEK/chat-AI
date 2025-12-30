import { ollamaGenerate } from "./src/services/ollama.service.js";

async function testOllama() {
  try {
    console.log("🔄 Testing Ollama connection...");
    console.log("📍 Ollama Base:", process.env.OLLAMA_BASE || "http://127.0.0.1:11434");
    console.log("🤖 Model:", process.env.OLLAMA_MODEL || "llama3.2:3b");
    
    // Test if Ollama is running
    const response = await fetch("http://127.0.0.1:11434/api/tags");
    
    if (!response.ok) {
      throw new Error(`Ollama server not responding: ${response.status}`);
    }
    
    const data = await response.json();
    console.log("✅ Ollama is running!");
    console.log("📋 Available models:");
    
    if (data.models && data.models.length > 0) {
      data.models.forEach(model => {
        console.log(`  - ${model.name} (${model.size})`);
      });
      
      // Test generation with the first available model
      const testModel = data.models[0].name;
      console.log(`\n🧪 Testing generation with model: ${testModel}`);
      
      const answer = await ollamaGenerate("Hello, how are you?", { system: "You are a helpful assistant." });
      console.log("✅ Generation test successful!");
      console.log("🤖 Response:", answer.substring(0, 100) + "...");
      
    } else {
      console.log("❌ No models found! Please install a model first.");
      console.log("💡 Try: ollama pull llama3.2:3b");
    }
    
  } catch (error) {
    console.error("❌ Ollama test failed:", error.message);
    
    if (error.message.includes("ECONNREFUSED")) {
      console.log("💡 Solution: Start Ollama with 'ollama serve'");
    } else if (error.message.includes("not found")) {
      console.log("💡 Solution: Install the model with 'ollama pull llama3.2:3b'");
    }
  }
}

testOllama();