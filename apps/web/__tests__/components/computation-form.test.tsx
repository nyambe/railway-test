import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ComputationForm } from "@/components/computation-form";

describe("ComputationForm", () => {
  it("renders input fields and submit button", () => {
    render(<ComputationForm onSubmit={vi.fn()} />);

    expect(screen.getByLabelText(/enter number a/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/enter number b/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /compute/i })
    ).toBeInTheDocument();
  });

  it("validates required fields", async () => {
    render(<ComputationForm onSubmit={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: /compute/i }));

    await waitFor(() => {
      expect(screen.getByText(/number a is required/i)).toBeInTheDocument();
      expect(screen.getByText(/number b is required/i)).toBeInTheDocument();
    });
  });

  it("validates number format", async () => {
    render(<ComputationForm onSubmit={vi.fn()} />);

    const inputA = screen.getByLabelText(/enter number a/i);
    const inputB = screen.getByLabelText(/enter number b/i);

    fireEvent.change(inputA, { target: { value: "abc" } });
    fireEvent.change(inputB, { target: { value: "xyz" } });
    fireEvent.click(screen.getByRole("button", { name: /compute/i }));

    await waitFor(() => {
      // Both fields show the same error since both have invalid values
      const errors = screen.getAllByText(/must be a valid number/i);
      expect(errors).toHaveLength(2);
    });
  });

  it("calls onSubmit with correct values", async () => {
    const onSubmit = vi.fn();
    render(<ComputationForm onSubmit={onSubmit} />);

    const inputA = screen.getByLabelText(/enter number a/i);
    const inputB = screen.getByLabelText(/enter number b/i);

    fireEvent.change(inputA, { target: { value: "10" } });
    fireEvent.change(inputB, { target: { value: "5" } });
    fireEvent.click(screen.getByRole("button", { name: /compute/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({ numberA: 10, numberB: 5 });
    });
  });

  it("handles decimal numbers", async () => {
    const onSubmit = vi.fn();
    render(<ComputationForm onSubmit={onSubmit} />);

    const inputA = screen.getByLabelText(/enter number a/i);
    const inputB = screen.getByLabelText(/enter number b/i);

    fireEvent.change(inputA, { target: { value: "10.5" } });
    fireEvent.change(inputB, { target: { value: "2.5" } });
    fireEvent.click(screen.getByRole("button", { name: /compute/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({ numberA: 10.5, numberB: 2.5 });
    });
  });

  it("handles negative numbers", async () => {
    const onSubmit = vi.fn();
    render(<ComputationForm onSubmit={onSubmit} />);

    const inputA = screen.getByLabelText(/enter number a/i);
    const inputB = screen.getByLabelText(/enter number b/i);

    fireEvent.change(inputA, { target: { value: "-10" } });
    fireEvent.change(inputB, { target: { value: "-5" } });
    fireEvent.click(screen.getByRole("button", { name: /compute/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({ numberA: -10, numberB: -5 });
    });
  });

  it("shows loading state when isLoading is true", () => {
    render(<ComputationForm onSubmit={vi.fn()} isLoading={true} />);

    expect(screen.getByRole("button", { name: /starting/i })).toBeDisabled();
  });

  it("disables form when disabled prop is true", () => {
    render(<ComputationForm onSubmit={vi.fn()} disabled={true} />);

    expect(screen.getByLabelText(/enter number a/i)).toBeDisabled();
    expect(screen.getByLabelText(/enter number b/i)).toBeDisabled();
    expect(screen.getByRole("button", { name: /compute/i })).toBeDisabled();
  });
});
