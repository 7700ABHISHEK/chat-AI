import jwt from "jsonwebtoken";
import User from "../models/User.model.js";
import { env } from "../config/env.js";
import { hashPassword, verifyPassword } from "../utils/crypto.js";
import { created, ok, fail } from "../utils/response.js";

function signToken(userId) {
  return jwt.sign({}, env.JWT_SECRET, {
    subject: String(userId),
    expiresIn: env.JWT_EXPIRES_IN
  });
}

export async function register(req, res) {
  try {
    const { name = "", email, password } = req.body || {};

    if (!email || !password) return fail(res, 400, "EMAIL_PASSWORD_REQUIRED");
    if (String(password).length < 6) return fail(res, 400, "PASSWORD_MIN_6");

    const exists = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (exists) return fail(res, 409, "EMAIL_ALREADY_EXISTS");

    const user = await User.create({
      name: String(name || "").trim(),
      email: String(email).toLowerCase().trim(),
      passwordHash: hashPassword(String(password))
    });

    const token = signToken(user._id);

    return created(
      res,
      { token, user: { id: user._id, name: user.name, email: user.email } },
      "REGISTERED"
    );
  } catch (error) {
    console.error("❌ Register error:", error);
    return fail(res, 500, "REGISTRATION_ERROR");
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return fail(res, 400, "EMAIL_PASSWORD_REQUIRED");

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) return fail(res, 401, "INVALID_CREDENTIALS");

    const isOk = verifyPassword(String(password), user.passwordHash);
    if (!isOk) return fail(res, 401, "INVALID_CREDENTIALS");

    const token = signToken(user._id);

    return ok(
      res,
      { token, user: { id: user._id, name: user.name, email: user.email } },
      "LOGGED_IN"
    );
  } catch (error) {
    console.error("❌ Login error:", error);
    return fail(res, 500, "LOGIN_ERROR");
  }
}

export async function me(req, res) {
  return ok(res, { user: req.user }, "ME");
}
