import { env } from "../config/env.js";

export async function ollamaChat({ model, messages }) {
    const res = await fetch(`${env.OLLAMA_BASE}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            model: model || env.OLLAMA_MODEL,
            messages,
            stream: false
        })
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        throw new Error(`OLLAMA_CHAT_FAILED: ${res.status} ${JSON.stringify(data)}`);
    }

    return data?.message?.content || "";
}