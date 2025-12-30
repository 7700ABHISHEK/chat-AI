import express from "express";
import { register, login, me } from "../controllers/auth.controller.js";
import { auth } from "../middlewares/auth.middleware.js";
import { rateLimit, authLimiter } from "../middlewares/rateLimit.middleware.js";

const router = express.Router();

router.post("/register", rateLimit(authLimiter), register);
router.post("/login", rateLimit(authLimiter), login);
router.get("/me", auth, me);

export default router;
