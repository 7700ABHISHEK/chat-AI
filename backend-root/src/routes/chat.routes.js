import express from "express";
import { auth } from "../middlewares/auth.middleware.js";
import { rateLimit, messageLimiter } from "../middlewares/rateLimit.middleware.js";
import {
  createConversation,
  listConversations,
  getMessages,
  sendMessage
} from "../controllers/chat.controller.js";

const router = express.Router();

router.use(auth);

router.get("/conversations", listConversations);
router.post("/conversations", createConversation);

router.get("/conversations/:conversationId/messages", getMessages);
router.post(
  "/conversations/:conversationId/messages",
  rateLimit(messageLimiter),
  sendMessage
);

export default router;
