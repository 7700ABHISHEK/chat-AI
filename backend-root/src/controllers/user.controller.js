import User from "../models/User.model.js";
import { ok, fail } from "../utils/response.js";

export async function searchUsers(req, res) {
  const q = String(req.query.q || "").trim().toLowerCase();
  if (!q) return ok(res, { users: [] }, "USERS");

  const users = await User.find({
    $or: [
      { email: { $regex: q, $options: "i" } },
      { name: { $regex: q, $options: "i" } }
    ]
  })
    .select("_id name email")
    .limit(10);

  return ok(res, { users }, "USERS");
}

export async function getUserByEmail(req, res) {
  const email = String(req.query.email || "").trim().toLowerCase();
  if (!email) return fail(res, 400, "EMAIL_REQUIRED");

  const user = await User.findOne({ email }).select("_id name email");
  if (!user) return fail(res, 404, "USER_NOT_FOUND");

  return ok(res, { user }, "USER");
}
