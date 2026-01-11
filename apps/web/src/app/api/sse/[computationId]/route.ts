import { NextRequest } from "next/server";
import { getComputation } from "@emma-legal/db";
import type { SSEJobEvent, JobStatus } from "@emma-legal/shared";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const POLL_INTERVAL_MS = 500;
const MAX_DURATION_MS = 120000;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ computationId: string }> }
) {
  const { computationId } = await params;

  const encoder = new TextEncoder();
  let lastJobStatuses: Record<string, JobStatus> = {};

  const stream = new ReadableStream({
    async start(controller) {
      const startTime = Date.now();

      const sendEvent = (event: SSEJobEvent) => {
        const data = `data: ${JSON.stringify(event)}\n\n`;
        controller.enqueue(encoder.encode(data));
      };

      const poll = async () => {
        try {
          if (Date.now() - startTime > MAX_DURATION_MS) {
            controller.close();
            return;
          }

          const computation = await getComputation(computationId);

          if (!computation) {
            sendEvent({
              type: "job_failed",
              data: {
                computationId,
                completedJobsCount: 0,
                totalJobs: 4,
                status: "failed",
                error: "Computation not found",
              },
              timestamp: new Date().toISOString(),
            });
            controller.close();
            return;
          }

          const jobs = computation.jobs;
          const jobEntries: [string, typeof jobs.add][] = [
            ["add", jobs.add],
            ["subtract", jobs.subtract],
            ["multiply", jobs.multiply],
            ["divide", jobs.divide],
          ];

          for (const [key, job] of jobEntries) {
            const prevStatus = lastJobStatuses[key];

            if (prevStatus !== job.status) {
              if (job.status === "completed") {
                sendEvent({
                  type: "job_completed",
                  data: {
                    computationId,
                    operation: job.operation,
                    result: job.result,
                    completedJobsCount: computation.completedJobsCount,
                    totalJobs: 4,
                    status: computation.status,
                  },
                  timestamp: new Date().toISOString(),
                });
              } else if (job.status === "failed") {
                sendEvent({
                  type: "job_failed",
                  data: {
                    computationId,
                    operation: job.operation,
                    error: job.error,
                    completedJobsCount: computation.completedJobsCount,
                    totalJobs: 4,
                    status: computation.status,
                  },
                  timestamp: new Date().toISOString(),
                });
              } else if (job.status === "processing") {
                sendEvent({
                  type: "job_started",
                  data: {
                    computationId,
                    operation: job.operation,
                    completedJobsCount: computation.completedJobsCount,
                    totalJobs: 4,
                    status: computation.status,
                  },
                  timestamp: new Date().toISOString(),
                });
              }
              lastJobStatuses[key] = job.status;
            }
          }

          if (
            computation.status === "completed" ||
            computation.status === "failed"
          ) {
            sendEvent({
              type: "computation_completed",
              data: {
                computationId,
                completedJobsCount: computation.completedJobsCount,
                totalJobs: 4,
                status: computation.status,
              },
              timestamp: new Date().toISOString(),
            });
            controller.close();
            return;
          }

          setTimeout(poll, POLL_INTERVAL_MS);
        } catch (error) {
          console.error("SSE poll error:", error);
          controller.close();
        }
      };

      poll();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
