import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ResultsDisplay } from "@/components/results-display";
import type { OperationType } from "@emma-legal/shared";

const defaultResults: Record<
  OperationType,
  { result: number | null; error: string | null; status: "pending" | "processing" | "completed" | "failed" }
> = {
  ADD: { result: null, error: null, status: "pending" },
  SUBTRACT: { result: null, error: null, status: "pending" },
  MULTIPLY: { result: null, error: null, status: "pending" },
  DIVIDE: { result: null, error: null, status: "pending" },
};

describe("ResultsDisplay", () => {
  it("shows waiting status for pending jobs", () => {
    render(
      <ResultsDisplay results={defaultResults} numberA={10} numberB={5} />
    );

    expect(screen.getAllByText(/waiting/i)).toHaveLength(4);
  });

  it("shows computing status for processing jobs", () => {
    const results = {
      ...defaultResults,
      ADD: { result: null, error: null, status: "processing" as const },
    };

    render(<ResultsDisplay results={results} numberA={10} numberB={5} />);

    expect(screen.getByText(/computing/i)).toBeInTheDocument();
  });

  it("displays completed results correctly", () => {
    const results = {
      ADD: { result: 15, error: null, status: "completed" as const },
      SUBTRACT: { result: 7, error: null, status: "completed" as const },
      MULTIPLY: { result: 50, error: null, status: "completed" as const },
      DIVIDE: { result: 2, error: null, status: "completed" as const },
    };

    render(<ResultsDisplay results={results} numberA={10} numberB={5} />);

    // Check for specific result values
    expect(screen.getByText("15")).toBeInTheDocument();
    expect(screen.getByText("7")).toBeInTheDocument();
    expect(screen.getByText("50")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("displays error for failed division by zero", () => {
    const results = {
      ...defaultResults,
      DIVIDE: {
        result: null,
        error: "Division by zero",
        status: "failed" as const,
      },
    };

    render(<ResultsDisplay results={results} numberA={10} numberB={0} />);

    expect(screen.getByText(/division by zero/i)).toBeInTheDocument();
  });

  it("formats operation labels with actual numbers", () => {
    const results = {
      ADD: { result: 15, error: null, status: "completed" as const },
      SUBTRACT: { result: null, error: null, status: "pending" as const },
      MULTIPLY: { result: null, error: null, status: "pending" as const },
      DIVIDE: { result: null, error: null, status: "pending" as const },
    };

    render(<ResultsDisplay results={results} numberA={10} numberB={5} />);

    // The component formats as "10 + 5 ="
    expect(screen.getByText(/10 \+ 5/)).toBeInTheDocument();
  });

  it("handles decimal results", () => {
    const results = {
      ...defaultResults,
      DIVIDE: { result: 3.333333, error: null, status: "completed" as const },
    };

    render(<ResultsDisplay results={results} numberA={10} numberB={3} />);

    expect(screen.getByText("3.333333")).toBeInTheDocument();
  });
});
