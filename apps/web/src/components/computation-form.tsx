"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ComputationFormProps {
  onSubmit: (data: { numberA: number; numberB: number }) => void;
  isLoading?: boolean;
  disabled?: boolean;
}

export function ComputationForm({
  onSubmit,
  isLoading = false,
  disabled = false,
}: ComputationFormProps) {
  const [numberA, setNumberA] = useState("");
  const [numberB, setNumberB] = useState("");
  const [errors, setErrors] = useState<{ numberA?: string; numberB?: string }>(
    {}
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: { numberA?: string; numberB?: string } = {};

    if (!numberA.trim()) {
      newErrors.numberA = "Number A is required";
    } else if (isNaN(Number(numberA))) {
      newErrors.numberA = "Must be a valid number";
    }

    if (!numberB.trim()) {
      newErrors.numberB = "Number B is required";
    } else if (isNaN(Number(numberB))) {
      newErrors.numberB = "Must be a valid number";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onSubmit({
      numberA: Number(numberA),
      numberB: Number(numberB),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 sm:flex-row sm:items-end">
      <div className="flex-1 space-y-2">
        <Label htmlFor="numberA">Enter number A</Label>
        <Input
          id="numberA"
          data-testid="number-a"
          type="text"
          inputMode="decimal"
          placeholder="Enter number A"
          value={numberA}
          onChange={(e) => setNumberA(e.target.value)}
          disabled={disabled || isLoading}
          aria-invalid={!!errors.numberA}
        />
        {errors.numberA && (
          <p className="text-sm text-destructive">{errors.numberA}</p>
        )}
      </div>

      <div className="flex-1 space-y-2">
        <Label htmlFor="numberB">Enter number B</Label>
        <Input
          id="numberB"
          data-testid="number-b"
          type="text"
          inputMode="decimal"
          placeholder="Enter number B"
          value={numberB}
          onChange={(e) => setNumberB(e.target.value)}
          disabled={disabled || isLoading}
          aria-invalid={!!errors.numberB}
        />
        {errors.numberB && (
          <p className="text-sm text-destructive">{errors.numberB}</p>
        )}
      </div>

      <Button
        type="submit"
        data-testid="compute-button"
        disabled={disabled || isLoading}
        className="sm:w-auto"
      >
        {isLoading ? "Starting..." : "Compute"}
      </Button>
    </form>
  );
}
