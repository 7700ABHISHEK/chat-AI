import { RateLimiterRedis, RateLimiterMemory } from "rate-limiter-flexible";
import { getRedis } from "../config/redis.js";

function createLimiter({ keyPrefix, points, duration }) {
  const redis = getRedis();

  if (redis) {
    return new RateLimiterRedis({
      storeClient: redis,
      keyPrefix,
      points,
      duration
    });
  }

  // fallback if redis not running
  return new RateLimiterMemory({ keyPrefix, points, duration });
}

function getClientIp(req) {
  const xf = req.headers["x-forwarded-for"];
  if (xf) {
    // x-forwarded-for can be: "ip1, ip2, ip3"
    const first = String(xf).split(",")[0].trim();
    if (first) return first;
  }
  return req.ip || "unknown";
}

export function rateLimit(limiter) {
  return async (req, res, next) => {
    try {
      const key = getClientIp(req);
      await limiter.consume(key, 1);
      next();
    } catch (e) {
      return res.status(429).json({ success: false, message: "TOO_MANY_REQUESTS" });
    }
  };
}

export const authLimiter = createLimiter({
  keyPrefix: "rl_auth",
  points: 20,
  duration: 60
}); // 20/min

export const messageLimiter = createLimiter({
  keyPrefix: "rl_msg",
  points: 60,
  duration: 60
}); // 60/min
