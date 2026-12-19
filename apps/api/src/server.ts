/**
 * API entry point.
 *
 * The FIRST statement must stay `import "dotenv/config"`: with
 * `module: commonjs` TypeScript emits `require`s in source order, so this runs
 * before `./env` (which validates and throws on a missing DATABASE_URL).
 */

import "dotenv/config";

import { createApp } from "./app";
import { env } from "./env";
import { logger } from "./core/utils/logger";

const app = createApp();

const server = app.listen(env.API_PORT, env.API_HOST);

server.once("listening", () => {
  logger.info("MintLaunch API started", {
    url: `http://${env.API_HOST}:${env.API_PORT}`,
    health: `http://localhost:${env.API_PORT}/api/v1/health`,
    nodeEnv: env.NODE_ENV,
  });
});

server.on("error", (error: Error) => {
  logger.error("MintLaunch API failed to start", { reason: error.message });
  process.exitCode = 1;
});

function shutdown(signal: NodeJS.Signals): void {
  logger.info("Shutting down", { signal });

  server.close(() => {
    process.exit(0);
  });

  const guard = setTimeout(() => {
    logger.error("Forced shutdown after grace period");
    process.exit(1);
  }, 10_000);
  guard.unref();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
