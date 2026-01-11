"use client";

import { OPERATION_LABELS, type OperationType } from "@emma-legal/shared";
import { Loader2 } from "lucide-react";

interface JobResultState {
  result: number | null;
  error: string | null;
  status: "pending" | "processing" | "completed" | "failed";
}

interface ResultsDisplayProps {
  results: Record<OperationType, JobResultState>;
  numberA: number;
  numberB: number;
}

export function ResultsDisplay({
  results,
  numberA,
  numberB,
}: ResultsDisplayProps) {
  const operations: OperationType[] = ["ADD", "SUBTRACT", "MULTIPLY", "DIVIDE"];

  const formatResult = (op: OperationType, state: JobResultState) => {
    const label = OPERATION_LABELS[op]
      .replace("A", String(numberA))
      .replace("B", String(numberB));

    if (state.status === "pending") {
      return (
        <span className="text-muted-foreground">
          {label} = <span className="italic">Waiting...</span>
        </span>
      );
    }

    if (state.status === "processing") {
      return (
        <span className="text-muted-foreground flex items-center gap-2">
          {label} = <Loader2 className="h-4 w-4 animate-spin" />
          <span className="italic">Computing...</span>
        </span>
      );
    }

    if (state.status === "failed" || state.error) {
      return (
        <span className="text-destructive">
          {label} = <span className="italic">{state.error || "Error"}</span>
        </span>
      );
    }

    return (
      <span>
        {label} = <span className="font-semibold">{state.result}</span>
      </span>
    );
  };

  return (
    <div className="space-y-2">
      {operations.map((op) => (
        <div key={op} className="text-sm">
          {formatResult(op, results[op])}
        </div>
      ))}
    </div>
  );
}
