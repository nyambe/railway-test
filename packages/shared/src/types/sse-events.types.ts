import { z } from "zod";
import { ComputationStatus, OperationType } from "./computation.types.js";

export const SSEEventType = z.enum([
  "job_started",
  "job_completed",
  "job_failed",
  "computation_completed",
  "heartbeat",
]);
export type SSEEventType = z.infer<typeof SSEEventType>;

export const SSEJobEventSchema = z.object({
  type: SSEEventType,
  data: z.object({
    computationId: z.string(),
    operation: OperationType.optional(),
    result: z.number().nullable().optional(),
    error: z.string().nullable().optional(),
    completedJobsCount: z.number(),
    totalJobs: z.literal(4),
    status: ComputationStatus,
  }),
  timestamp: z.string(),
});
export type SSEJobEvent = z.infer<typeof SSEJobEventSchema>;
