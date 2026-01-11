import { createComputationWorker } from "./processors/computation.processor.js";
import { closeRedisConnection } from "@emma-legal/queue";
import { closeConnection } from "@emma-legal/db";

console.log("[Worker] Starting computation worker...");

const worker = createComputationWorker();

console.log("[Worker] Worker started and listening for jobs");

async function shutdown(): Promise<void> {
  console.log("[Worker] Shutting down...");

  await worker.close();
  await closeRedisConnection();
  await closeConnection();

  console.log("[Worker] Shutdown complete");
  process.exit(0);
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
