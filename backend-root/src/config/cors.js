import { env } from "./env.js";

export function corsOptions() {
  // allow multiple origins if you want: "http://a.com,http://b.com"
  const allowed = (env.CORS_ORIGIN || "*")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (allowed.includes("*") || allowed.includes(origin)) return callback(null, true);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true
  };
}
