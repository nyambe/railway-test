import { z } from "zod";

export const OperationType = z.enum(["ADD", "SUBTRACT", "MULTIPLY", "DIVIDE"]);
export type OperationType = z.infer<typeof OperationType>;

export const JobStatus = z.enum([
  "pending",
  "processing",
  "completed",
  "failed",
]);
export type JobStatus = z.infer<typeof JobStatus>;

export const ComputationStatus = z.enum([
  "pending",
  "processing",
  "completed",
  "failed",
]);
export type ComputationStatus = z.infer<typeof ComputationStatus>;

export const JobResultSchema = z.object({
  operation: OperationType,
  result: z.number().nullable(),
  error: z.string().nullable(),
  status: JobStatus,
  startedAt: z.date().nullable(),
  completedAt: z.date().nullable(),
});
export type JobResult = z.infer<typeof JobResultSchema>;

export const ComputationSchema = z.object({
  _id: z.string(),
  numberA: z.number(),
  numberB: z.number(),
  status: ComputationStatus,
  jobs: z.object({
    add: JobResultSchema,
    subtract: JobResultSchema,
    multiply: JobResultSchema,
    divide: JobResultSchema,
  }),
  completedJobsCount: z.number().min(0).max(4),
  totalJobs: z.literal(4),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type Computation = z.infer<typeof ComputationSchema>;

export const CreateComputationInputSchema = z.object({
  numberA: z.number({
    required_error: "Number A is required",
    invalid_type_error: "Number A must be a number",
  }),
  numberB: z.number({
    required_error: "Number B is required",
    invalid_type_error: "Number B must be a number",
  }),
});
export type CreateComputationInput = z.infer<typeof CreateComputationInputSchema>;

export const GetComputationInputSchema = z.object({
  id: z.string().min(1, "Computation ID is required"),
});
export type GetComputationInput = z.infer<typeof GetComputationInputSchema>;
