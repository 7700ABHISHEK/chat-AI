import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema({
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  lastMessageAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for better query performance
conversationSchema.index({ members: 1 });
conversationSchema.index({ lastMessageAt: -1 });

// Ensure only 2 members per conversation (for direct messaging)
conversationSchema.pre('save', function(next) {
  if (this.members.length !== 2) {
    next(new Error('Conversation must have exactly 2 members'));
  } else {
    next();
  }
});

export const Conversation = mongoose.model('Conversation', conversationSchema);