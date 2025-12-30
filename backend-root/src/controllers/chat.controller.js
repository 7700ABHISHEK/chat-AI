import { Conversation } from "../models/conversation.model.js";
import { Message } from "../models/message.model.js";
import User from "../models/User.model.js";
import { ok, created, fail } from "../utils/response.js";

function toId(x) {
  return String(x || "");
}

export async function createConversation(req, res) {
  const myId = req.user._id;
  const { otherUserId } = req.body || {};

  if (!otherUserId) return fail(res, 400, "OTHER_USER_ID_REQUIRED");
  if (toId(otherUserId) === toId(myId)) return fail(res, 400, "CANNOT_CHAT_WITH_SELF");

  const other = await User.findById(otherUserId).select("_id name email");
  if (!other) return fail(res, 404, "OTHER_USER_NOT_FOUND");

  const existing = await Conversation.findOne({
    members: { $all: [myId, other._id] }
  }).populate("members", "_id name email");

  if (existing) {
    return ok(res, { conversation: existing }, "CONVERSATION_EXISTS");
  }

  const conversation = await Conversation.create({
    members: [myId, other._id],
    lastMessageAt: null
  });

  const populated = await Conversation.findById(conversation._id).populate(
    "members",
    "_id name email"
  );

  return created(res, { conversation: populated }, "CONVERSATION_CREATED");
}

export async function listConversations(req, res) {
  const myId = req.user._id;

  const conversations = await Conversation.find({ members: myId })
    .sort({ lastMessageAt: -1, updatedAt: -1 })
    .populate("members", "_id name email")
    .lean();

  return ok(res, { conversations }, "CONVERSATIONS");
}

export async function getMessages(req, res) {
  const myId = req.user._id;
  const { conversationId } = req.params;

  const conv = await Conversation.findById(conversationId);
  if (!conv) return fail(res, 404, "CONVERSATION_NOT_FOUND");

  const isMember = conv.members.some((m) => String(m) === String(myId));
  if (!isMember) return fail(res, 403, "NOT_A_MEMBER");

  const messages = await Message.find({ conversationId })
    .sort({ createdAt: 1 })
    .populate("senderId", "_id name email")
    .lean();

  return ok(res, { messages }, "MESSAGES");
}

export async function sendMessage(req, res) {
  const myId = req.user._id;
  const { conversationId } = req.params;
  const { text } = req.body || {};

  if (!text || !String(text).trim()) return fail(res, 400, "TEXT_REQUIRED");

  const conv = await Conversation.findById(conversationId);
  if (!conv) return fail(res, 404, "CONVERSATION_NOT_FOUND");

  const isMember = conv.members.some((m) => String(m) === String(myId));
  if (!isMember) return fail(res, 403, "NOT_A_MEMBER");

  const msg = await Message.create({
    conversationId,
    senderId: myId,
    text: String(text).trim()
  });

  await Conversation.updateOne(
    { _id: conversationId },
    { $set: { lastMessageAt: new Date() } }
  );

  const populated = await Message.findById(msg._id)
    .populate("senderId", "_id name email")
    .lean();

  return created(res, { message: populated }, "MESSAGE_SENT");
}
