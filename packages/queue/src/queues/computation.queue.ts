import { Queue, QueueEvents } from "bullmq";
import { getRedisConnection } from "../connection.js";
import type { ComputationJobData } from "@emma-legal/shared";
import { OPERATIONS } from "@emma-legal/shared";

export const COMPUTATION_QUEUE_NAME = "computation-queue";

let computationQueue: Queue | null = null;
let computationQueueEvents: QueueEvents | null = null;

export function getComputationQueue(): Queue {
  if (!computationQueue) {
    computationQueue = new Queue(COMPUTATION_QUEUE_NAME, {
      connection: getRedisConnection(),
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 1000,
        },
        removeOnComplete: {
          age: 3600,
          count: 1000,
        },
        removeOnFail: {
          age: 86400,
        },
      },
    });
  }
  return computationQueue;
}

export function getComputationQueueEvents(): QueueEvents {
  if (!computationQueueEvents) {
    computationQueueEvents = new QueueEvents(COMPUTATION_QUEUE_NAME, {
      connection: getRedisConnection(),
    });
  }
  return computationQueueEvents;
}

export async function addComputationJobs(
  computationId: string,
  numberA: number,
  numberB: number
): Promise<void> {
  const queue = getComputationQueue();

  const jobs = OPERATIONS.map((operation) => ({
    name: `${operation.toLowerCase()}-${computationId}`,
    data: {
      computationId,
      numberA,
      numberB,
      operation,
    } as ComputationJobData,
  }));

  await queue.addBulk(jobs);
}

export async function closeComputationQueue(): Promise<void> {
  if (computationQueueEvents) {
    await computationQueueEvents.close();
    computationQueueEvents = null;
  }
  if (computationQueue) {
    await computationQueue.close();
    computationQueue = null;
  }
}
