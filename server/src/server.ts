import type { Server } from "node:http";
import { app } from "./app";
import { connectDatabase, disconnectDatabase } from "./config/database";
import { env } from "./config/env";

let server: Server | undefined;
let shuttingDown = false;

async function start(): Promise<void> {
  await connectDatabase();

  server = app.listen(env.PORT, () => {
    console.info(`Airfare Travel API listening on port ${env.PORT}.`);
  });

  server.on("error", (error) => {
    console.error("API server failed to start:", error);
    process.exitCode = 1;
  });
}

async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;
  console.info(`${signal} received; shutting down API.`);

  try {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server?.close((error) => (error ? reject(error) : resolve()));
      });
    }
    await disconnectDatabase();
  } catch (error) {
    console.error("API shutdown failed:", error);
    process.exitCode = 1;
  }
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

void start().catch((error: unknown) => {
  console.error("API startup failed:", error);
  process.exitCode = 1;
});
