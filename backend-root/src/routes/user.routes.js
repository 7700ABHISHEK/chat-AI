import express from "express";
import { auth } from "../middlewares/auth.middleware.js";
import { searchUsers, getUserByEmail } from "../controllers/user.controller.js";

const router = express.Router();

router.get("/search", auth, searchUsers);
router.get("/by-email", auth, getUserByEmail);

export default router;
