import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { createApp } from "./app.js";

async function start() {
  await connectDB();

  const app = createApp();

  app.listen(env.PORT, () => {
    console.log(`✅ Backend running: http://localhost:${env.PORT}`);
  });
}

start().catch((e) => {
  console.error("❌ Failed to start server:", e);
  process.exit(1);
});
