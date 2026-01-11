import type { OperationType } from "@emma-legal/shared";

export interface CalculationResult {
  result: number | null;
  error: string | null;
}

export function performCalculation(
  numberA: number,
  numberB: number,
  operation: OperationType
): CalculationResult {
  switch (operation) {
    case "ADD":
      return { result: numberA + numberB, error: null };

    case "SUBTRACT":
      return { result: numberA - numberB, error: null };

    case "MULTIPLY":
      return { result: numberA * numberB, error: null };

    case "DIVIDE":
      if (numberB === 0) {
        return { result: null, error: "Division by zero" };
      }
      return { result: numberA / numberB, error: null };

    default:
      return { result: null, error: `Unknown operation: ${operation}` };
  }
}
