import { z } from "zod";
import { OperationType } from "./computation.types.js";

export const ComputationJobDataSchema = z.object({
  computationId: z.string(),
  numberA: z.number(),
  numberB: z.number(),
  operation: OperationType,
});
export type ComputationJobData = z.infer<typeof ComputationJobDataSchema>;

export const ComputationJobResultSchema = z.object({
  operation: OperationType,
  result: z.number().nullable(),
  error: z.string().nullable(),
});
export type ComputationJobResult = z.infer<typeof ComputationJobResultSchema>;
