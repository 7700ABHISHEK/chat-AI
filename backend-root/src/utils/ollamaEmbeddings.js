import { env } from "../config/env.js";

export async function ollamaEmbed(text) {
    const res = await fetch(`${env.OLLAMA_BASE_URL}/api/embeddings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            model: env.OLLAMA_EMBED_MODEL,
            prompt: text
        })
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        throw new Error(`OLLAMA_EMBED_FAILED: ${res.status} ${JSON.stringify(data)}`);
    }

    return data?.embedding || [];
}
