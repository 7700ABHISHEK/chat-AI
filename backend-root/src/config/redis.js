import Redis from "ioredis";
import { env } from "./env.js";

let redis = null;

export function getRedis() {
  if (!env.REDIS_URL) return null;
  if (redis) return redis;

  redis = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: 1,
    enableReadyCheck: true
  });

  redis.on("connect", () => console.log("✅ Redis connected"));
  redis.on("error", (e) => console.log("⚠️ Redis error:", e.message));

  return redis;
}
