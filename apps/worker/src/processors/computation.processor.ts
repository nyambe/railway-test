import { Job, Worker } from "bullmq";
import {
  getRedisConnection,
  COMPUTATION_QUEUE_NAME,
} from "@emma-legal/queue";
import {
  updateJobResult,
  incrementCompletedJobs,
  checkAndUpdateComputationCompletion,
} from "@emma-legal/db";
import type {
  ComputationJobData,
  ComputationJobResult,
} from "@emma-legal/shared";
import { JOB_PROCESSING_DELAY_MS } from "@emma-legal/shared";
import { performCalculation } from "../utils/math-operations.js";

async function processComputationJob(
  job: Job<ComputationJobData>
): Promise<ComputationJobResult> {
  const { computationId, numberA, numberB, operation } = job.data;

  console.log(
    `[Worker] Processing job: ${operation} for computation ${computationId}`
  );

  await updateJobResult(computationId, operation, {
    status: "processing",
    startedAt: new Date(),
  });

  await new Promise((resolve) => setTimeout(resolve, JOB_PROCESSING_DELAY_MS));

  const { result, error } = performCalculation(numberA, numberB, operation);

  await updateJobResult(computationId, operation, {
    status: error ? "failed" : "completed",
    result,
    error,
    completedAt: new Date(),
  });

  await incrementCompletedJobs(computationId);

  await checkAndUpdateComputationCompletion(computationId);

  console.log(
    `[Worker] Completed job: ${operation} = ${result ?? error} for computation ${computationId}`
  );

  return { operation, result, error };
}

export function createComputationWorker(): Worker<
  ComputationJobData,
  ComputationJobResult
> {
  const worker = new Worker<ComputationJobData, ComputationJobResult>(
    COMPUTATION_QUEUE_NAME,
    processComputationJob,
    {
      connection: getRedisConnection(),
      concurrency: 4,
    }
  );

  worker.on("completed", (job, result) => {
    console.log(`[Worker] Job ${job.id} completed:`, result);
  });

  worker.on("failed", (job, error) => {
    console.error(`[Worker] Job ${job?.id} failed:`, error);
  });

  worker.on("error", (error) => {
    console.error("[Worker] Worker error:", error);
  });

  return worker;
}
