import mongoose from "mongoose";

const aiMessageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['user', 'assistant'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
});

const aiConversationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userEmail: {
    type: String,
    required: true
  },
  messages: [aiMessageSchema],
  title: {
    type: String,
    default: "AI Conversation"
  },
  lastActivity: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for better query performance
aiConversationSchema.index({ userId: 1, lastActivity: -1 });
aiConversationSchema.index({ userEmail: 1, lastActivity: -1 });

export const AIConversation = mongoose.model('AIConversation', aiConversationSchema);