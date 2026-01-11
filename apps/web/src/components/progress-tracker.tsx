"use client";

import { Progress } from "@/components/ui/progress";
import type { ComputationStatus } from "@emma-legal/shared";

interface ProgressTrackerProps {
  completed: number;
  total: number;
  status: ComputationStatus;
}

export function ProgressTracker({
  completed,
  total,
  status,
}: ProgressTrackerProps) {
  const percentage = Math.round((completed / total) * 100);

  const getStatusText = () => {
    if (status === "completed") {
      return "Completed!";
    }
    if (status === "failed") {
      return "Completed with errors";
    }
    if (status === "processing") {
      return `Computing... ${completed} out of ${total} jobs finished`;
    }
    return "Waiting to start...";
  };

  return (
    <div
      className="space-y-2"
      data-testid="progress-tracker"
      role="progressbar"
      aria-valuenow={percentage}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <p className="text-sm text-muted-foreground text-center">
        {getStatusText()}
      </p>
      <Progress value={percentage} className="h-3" />
    </div>
  );
}
