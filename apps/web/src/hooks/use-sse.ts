"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import type { SSEJobEvent, ComputationStatus, OperationType } from "@emma-legal/shared";

interface JobResultState {
  result: number | null;
  error: string | null;
  status: "pending" | "processing" | "completed" | "failed";
}

interface UseSSEOptions {
  computationId: string | null;
  onJobCompleted?: (event: SSEJobEvent) => void;
  onComputationCompleted?: (event: SSEJobEvent) => void;
  enabled?: boolean;
}

interface UseSSEReturn {
  isConnected: boolean;
  completedJobsCount: number;
  results: Record<OperationType, JobResultState>;
  status: ComputationStatus;
  error: string | null;
}

const initialResults: Record<OperationType, JobResultState> = {
  ADD: { result: null, error: null, status: "pending" },
  SUBTRACT: { result: null, error: null, status: "pending" },
  MULTIPLY: { result: null, error: null, status: "pending" },
  DIVIDE: { result: null, error: null, status: "pending" },
};

export function useSSE({
  computationId,
  onJobCompleted,
  onComputationCompleted,
  enabled = true,
}: UseSSEOptions): UseSSEReturn {
  const [isConnected, setIsConnected] = useState(false);
  const [completedJobsCount, setCompletedJobsCount] = useState(0);
  const [results, setResults] = useState<Record<OperationType, JobResultState>>(initialResults);
  const [status, setStatus] = useState<ComputationStatus>("pending");
  const [error, setError] = useState<string | null>(null);

  const eventSourceRef = useRef<EventSource | null>(null);

  const connect = useCallback(() => {
    if (!computationId || !enabled) return;

    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    setResults(initialResults);
    setCompletedJobsCount(0);
    setStatus("processing");
    setError(null);

    const eventSource = new EventSource(`/api/sse/${computationId}`);
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      setIsConnected(true);
      setError(null);
    };

    eventSource.onmessage = (event) => {
      try {
        const data: SSEJobEvent = JSON.parse(event.data);

        setCompletedJobsCount(data.data.completedJobsCount);
        setStatus(data.data.status);

        if (data.type === "job_started" && data.data.operation) {
          setResults((prev) => ({
            ...prev,
            [data.data.operation!]: {
              ...prev[data.data.operation!],
              status: "processing",
            },
          }));
        }

        if (data.type === "job_completed" && data.data.operation) {
          setResults((prev) => ({
            ...prev,
            [data.data.operation!]: {
              result: data.data.result ?? null,
              error: null,
              status: "completed",
            },
          }));
          onJobCompleted?.(data);
        }

        if (data.type === "job_failed" && data.data.operation) {
          setResults((prev) => ({
            ...prev,
            [data.data.operation!]: {
              result: null,
              error: data.data.error ?? "Unknown error",
              status: "failed",
            },
          }));
        }

        if (data.type === "computation_completed") {
          onComputationCompleted?.(data);
          eventSource.close();
          setIsConnected(false);
        }
      } catch (err) {
        console.error("Failed to parse SSE event:", err);
      }
    };

    eventSource.onerror = () => {
      setError("Connection lost");
      setIsConnected(false);
      eventSource.close();
    };
  }, [computationId, enabled, onJobCompleted, onComputationCompleted]);

  useEffect(() => {
    connect();

    return () => {
      eventSourceRef.current?.close();
    };
  }, [connect]);

  return {
    isConnected,
    completedJobsCount,
    results,
    status,
    error,
  };
}
