"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { ComputationForm } from "@/components/computation-form";
import { ProgressTracker } from "@/components/progress-tracker";
import { ResultsDisplay } from "@/components/results-display";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSSE } from "@/hooks/use-sse";

export default function Home() {
  const [computationId, setComputationId] = useState<string | null>(null);
  const [inputValues, setInputValues] = useState<{
    numberA: number;
    numberB: number;
  } | null>(null);

  const createMutation = trpc.computation.create.useMutation({
    onSuccess: (data) => {
      setComputationId(data.id);
    },
  });

  const { completedJobsCount, results, status } = useSSE({
    computationId,
    enabled: !!computationId,
    onComputationCompleted: () => {
      // Computation finished
    },
  });

  const handleSubmit = (data: { numberA: number; numberB: number }) => {
    setInputValues(data);
    setComputationId(null);
    createMutation.mutate(data);
  };

  const isComputing = computationId !== null && status === "processing";

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-center">Computation Queue</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <ComputationForm
              onSubmit={handleSubmit}
              isLoading={createMutation.isPending}
              disabled={isComputing}
            />

            {createMutation.error && (
              <p className="text-sm text-destructive text-center">
                Error: {createMutation.error.message}
              </p>
            )}

            {computationId && inputValues && (
              <>
                <ProgressTracker
                  completed={completedJobsCount}
                  total={4}
                  status={status}
                />

                <ResultsDisplay
                  results={results}
                  numberA={inputValues.numberA}
                  numberB={inputValues.numberB}
                />
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
