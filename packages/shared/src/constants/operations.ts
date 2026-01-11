import type { OperationType } from "../types/computation.types.js";

export const OPERATIONS: readonly OperationType[] = [
  "ADD",
  "SUBTRACT",
  "MULTIPLY",
  "DIVIDE",
] as const;

export const OPERATION_SYMBOLS: Record<OperationType, string> = {
  ADD: "+",
  SUBTRACT: "-",
  MULTIPLY: "*",
  DIVIDE: "/",
};

export const OPERATION_LABELS: Record<OperationType, string> = {
  ADD: "A + B",
  SUBTRACT: "A - B",
  MULTIPLY: "A * B",
  DIVIDE: "A / B",
};

export const TOTAL_JOBS = 4;
export const JOB_PROCESSING_DELAY_MS = 3000;
