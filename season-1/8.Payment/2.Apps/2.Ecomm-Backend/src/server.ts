import { buildApp } from "./app.js";
import { env } from "./config/env.js";
import { closeRedis, connectRedis } from "./common/utils/redis.js";
import { pool } from "./database/pool.js";
import { startJobs } from "./jobs/jobs.js";

const app = await buildApp();
await connectRedis();
await app.listen({ port: env.port, host: "127.0.0.1" });
if (env.jobsEnabled) startJobs();
console.log(`Jaldi backend listening on http://127.0.0.1:${env.port}`);

const shutdown = async () => {
  await app.close();
  await closeRedis();
  await pool.end();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
