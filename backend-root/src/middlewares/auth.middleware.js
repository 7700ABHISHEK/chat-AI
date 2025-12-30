import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import User from "../models/User.model.js";

export async function auth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) return res.status(401).json({ success: false, message: "AUTH_REQUIRED" });

    const payload = jwt.verify(token, env.JWT_SECRET);

    const user = await User.findById(payload.sub).select("_id name email");
    if (!user) return res.status(401).json({ success: false, message: "INVALID_TOKEN_USER" });

    req.user = user;
    next();
  } catch (e) {
    return res.status(401).json({ success: false, message: "INVALID_TOKEN" });
  }
}
