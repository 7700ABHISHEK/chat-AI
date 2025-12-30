const OLLAMA_BASE = process.env.OLLAMA_BASE || "http://127.0.0.1:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "llama3.2:1b";

/**
 * Get list of available models
 */
async function getAvailableModels() {
  try {
    const res = await fetch(`${OLLAMA_BASE}/api/tags`);
    if (!res.ok) {
      throw new Error(`Failed to get models: ${res.status}`);
    }
    const data = await res.json();
    return data.models || [];
  } catch (error) {
    console.error("❌ Failed to get available models:", error);
    return [];
  }
}

/**
 * Simple one-shot generation
 * @param {string} prompt
 * @param {{system?: string}} opts
 */
export async function ollamaGenerate(prompt, opts = {}) {
  // Check if specified model exists, if not use first available GENERATION model
  let modelToUse = OLLAMA_MODEL;
  
  try {
    const availableModels = await getAvailableModels();
    const modelExists = availableModels.some(m => m.name === OLLAMA_MODEL);
    
    if (!modelExists && availableModels.length > 0) {
      // Filter out embedding models and only use generation models
      const generationModels = availableModels.filter(m => {
        const modelName = m.name.toLowerCase();
        // Exclude embedding models
        return !modelName.includes('embed') && 
               !modelName.includes('embedding') && 
               !modelName.includes('nomic-embed');
      });
      
      if (generationModels.length > 0) {
        modelToUse = generationModels[0].name;
        console.log(`⚠️  Model '${OLLAMA_MODEL}' not found, using generation model '${modelToUse}' instead`);
      } else {
        throw new Error(`No text generation models available. Found models: ${availableModels.map(m => m.name).join(', ')}. Please install a generation model like 'ollama pull llama3.2:1b'`);
      }
    } else if (availableModels.length === 0) {
      throw new Error("No Ollama models available. Please install a model first with 'ollama pull llama3.2:1b'");
    }
  } catch (error) {
    console.error("❌ Error checking models:", error);
    // Continue with original model and let it fail with proper error
  }

  const res = await fetch(`${OLLAMA_BASE}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: modelToUse,
      prompt,
      system: opts.system || "",
      stream: false
    })
  });

  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`OLLAMA_FAILED: ${res.status} ${txt}`);
  }

  const data = await res.json();
  return data?.response || "";
}
