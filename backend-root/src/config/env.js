import dotenv from "dotenv";

dotenv.config();

function must(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env: ${name}`);
  return v;
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number.parseInt(process.env.PORT || "8080", 10),

  MONGO_URI: must("MONGO_URI"),
  PRODUCTS_DB: process.env.PRODUCTS_DB || "data_extraction",
  USERS_DB: process.env.USERS_DB || "test",

  JWT_SECRET: must("JWT_SECRET"),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",

  REDIS_URL: process.env.REDIS_URL || "",

  CORS_ORIGIN: process.env.CORS_ORIGIN || "*",

  // Ollama configuration
  OLLAMA_BASE: process.env.OLLAMA_BASE || "http://127.0.0.1:11434",
  OLLAMA_BASE_URL: process.env.OLLAMA_BASE || "http://127.0.0.1:11434",
  OLLAMA_MODEL: process.env.OLLAMA_MODEL || "llama3.2:1b",
  OLLAMA_EMBED_MODEL: process.env.OLLAMA_EMBED_MODEL || "llama3.2:1b"
};
