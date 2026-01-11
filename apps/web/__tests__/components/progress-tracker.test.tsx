import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProgressTracker } from "@/components/progress-tracker";

describe("ProgressTracker", () => {
  it("displays correct progress text when processing", () => {
    render(<ProgressTracker completed={2} total={4} status="processing" />);

    expect(
      screen.getByText(/computing.*2 out of 4 jobs finished/i)
    ).toBeInTheDocument();
  });

  it("shows progress bar with correct percentage", () => {
    render(<ProgressTracker completed={2} total={4} status="processing" />);

    const progressBar = screen.getByTestId("progress-tracker");
    expect(progressBar).toHaveAttribute("aria-valuenow", "50");
  });

  it("shows 0% when no jobs completed", () => {
    render(<ProgressTracker completed={0} total={4} status="processing" />);

    const progressBar = screen.getByTestId("progress-tracker");
    expect(progressBar).toHaveAttribute("aria-valuenow", "0");
  });

  it("shows 100% when all jobs completed", () => {
    render(<ProgressTracker completed={4} total={4} status="completed" />);

    const progressBar = screen.getByTestId("progress-tracker");
    expect(progressBar).toHaveAttribute("aria-valuenow", "100");
  });

  it("shows completion state when status is completed", () => {
    render(<ProgressTracker completed={4} total={4} status="completed" />);

    expect(screen.getByText(/completed/i)).toBeInTheDocument();
  });

  it("shows error state when status is failed", () => {
    render(<ProgressTracker completed={4} total={4} status="failed" />);

    expect(screen.getByText(/completed with errors/i)).toBeInTheDocument();
  });

  it("shows waiting state when status is pending", () => {
    render(<ProgressTracker completed={0} total={4} status="pending" />);

    expect(screen.getByText(/waiting to start/i)).toBeInTheDocument();
  });
});
