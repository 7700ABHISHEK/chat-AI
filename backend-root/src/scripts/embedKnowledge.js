import mongoose from "mongoose";
import { env } from "../config/env.js";
import KnowledgeDoc from "../models/KnowledgeDoc.model.js";
import { ollamaEmbed } from "../utils/ollamaEmbeddings.js";

async function main() {
  await mongoose.connect(env.MONGO_URI);
  console.log("✅ Connected Mongo for embedding");

  const docs = await KnowledgeDoc.find({ $or: [{ embedding: { $exists: false } }, { embedding: { $size: 0 } }] });
  console.log(`Found ${docs.length} docs without embedding`);

  for (const d of docs) {
    const text = `${d.title}\n\n${d.content}`;
    const embedding = await ollamaEmbed(text);

    d.embedding = embedding;
    await d.save();
    console.log(`✅ Embedded: ${d._id} (${d.title})`);
  }

  console.log("✅ Done");
  process.exit(0);
}

main().catch((e) => {
  console.error("❌ Embed script failed:", e);
  process.exit(1);
});
