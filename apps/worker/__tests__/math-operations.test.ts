import { describe, it, expect } from "vitest";
import { performCalculation } from "../src/utils/math-operations.js";

describe("performCalculation", () => {
  describe("ADD operation", () => {
    it("correctly adds two positive numbers", () => {
      const result = performCalculation(10, 5, "ADD");
      expect(result).toEqual({ result: 15, error: null });
    });

    it("correctly adds negative numbers", () => {
      const result = performCalculation(-10, 5, "ADD");
      expect(result).toEqual({ result: -5, error: null });
    });

    it("correctly adds zero", () => {
      const result = performCalculation(10, 0, "ADD");
      expect(result).toEqual({ result: 10, error: null });
    });

    it("handles decimal numbers", () => {
      const result = performCalculation(10.5, 2.5, "ADD");
      expect(result).toEqual({ result: 13, error: null });
    });
  });

  describe("SUBTRACT operation", () => {
    it("correctly subtracts two positive numbers", () => {
      const result = performCalculation(10, 5, "SUBTRACT");
      expect(result).toEqual({ result: 5, error: null });
    });

    it("correctly subtracts negative numbers", () => {
      const result = performCalculation(10, -5, "SUBTRACT");
      expect(result).toEqual({ result: 15, error: null });
    });

    it("handles negative result", () => {
      const result = performCalculation(5, 10, "SUBTRACT");
      expect(result).toEqual({ result: -5, error: null });
    });
  });

  describe("MULTIPLY operation", () => {
    it("correctly multiplies two positive numbers", () => {
      const result = performCalculation(10, 5, "MULTIPLY");
      expect(result).toEqual({ result: 50, error: null });
    });

    it("correctly multiplies by negative number", () => {
      const result = performCalculation(-10, 5, "MULTIPLY");
      expect(result).toEqual({ result: -50, error: null });
    });

    it("correctly multiplies two negative numbers", () => {
      const result = performCalculation(-10, -5, "MULTIPLY");
      expect(result).toEqual({ result: 50, error: null });
    });

    it("handles multiplication by zero", () => {
      const result = performCalculation(10, 0, "MULTIPLY");
      expect(result).toEqual({ result: 0, error: null });
    });
  });

  describe("DIVIDE operation", () => {
    it("correctly divides two positive numbers", () => {
      const result = performCalculation(10, 5, "DIVIDE");
      expect(result).toEqual({ result: 2, error: null });
    });

    it("handles decimal result", () => {
      const result = performCalculation(10, 4, "DIVIDE");
      expect(result).toEqual({ result: 2.5, error: null });
    });

    it("handles division by zero", () => {
      const result = performCalculation(10, 0, "DIVIDE");
      expect(result).toEqual({ result: null, error: "Division by zero" });
    });

    it("correctly divides negative numbers", () => {
      const result = performCalculation(-10, 5, "DIVIDE");
      expect(result).toEqual({ result: -2, error: null });
    });

    it("correctly divides zero by a number", () => {
      const result = performCalculation(0, 5, "DIVIDE");
      expect(result).toEqual({ result: 0, error: null });
    });
  });

  describe("edge cases", () => {
    it("handles very large numbers", () => {
      const result = performCalculation(1e10, 1e10, "ADD");
      expect(result).toEqual({ result: 2e10, error: null });
    });

    it("handles very small decimals", () => {
      const result = performCalculation(0.1, 0.2, "ADD");
      expect(result.result).toBeCloseTo(0.3, 10);
      expect(result.error).toBeNull();
    });
  });
});
