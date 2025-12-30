import mongoose from "mongoose";

const KnowledgeDocSchema = new mongoose.Schema(
    {
        title: { type: String, trim: true, default: "" },
        content: { type: String, required: true },
        tags: [{ type: String, trim: true }],
        source: { type: String, trim: true, default: "" },

        // ✅ local embeddings storage
        embedding: { type: [Number], default: [] }
    },
    { timestamps: true }
);

// keep text index too (hybrid helps)
KnowledgeDocSchema.index({ title: "text", content: "text", tags: "text" });

export default mongoose.model("KnowledgeDoc", KnowledgeDocSchema);
