import express from "express";
import { askAI, getConversationHistory, createNewConversation } from "../controllers/ai.controller.js";
import { auth } from "../middlewares/auth.middleware.js";

const router = express.Router();

// All AI routes require authentication
router.post("/ask", auth, askAI);
router.get("/conversations", auth, getConversationHistory);
router.post("/conversations/new", auth, createNewConversation);

export default router;
