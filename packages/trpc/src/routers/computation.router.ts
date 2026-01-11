import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "../init.js";
import {
  CreateComputationInputSchema,
  GetComputationInputSchema,
} from "@emma-legal/shared";
import {
  createComputation,
  getComputation,
  getRecentComputations,
  updateComputationStatus,
} from "@emma-legal/db";
import { addComputationJobs } from "@emma-legal/queue";
import { TRPCError } from "@trpc/server";

export const computationRouter = createTRPCRouter({
  create: publicProcedure
    .input(CreateComputationInputSchema)
    .mutation(async ({ input }) => {
      const { numberA, numberB } = input;

      const { id } = await createComputation(numberA, numberB);

      await updateComputationStatus(id, "processing");
      await addComputationJobs(id, numberA, numberB);

      return {
        id,
        message: "Computation started",
      };
    }),

  getById: publicProcedure
    .input(GetComputationInputSchema)
    .query(async ({ input }) => {
      const computation = await getComputation(input.id);

      if (!computation) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Computation not found",
        });
      }

      return computation;
    }),

  getRecent: publicProcedure
    .input(
      z
        .object({
          limit: z.number().min(1).max(50).default(10),
        })
        .optional()
    )
    .query(async ({ input }) => {
      const limit = input?.limit ?? 10;
      return getRecentComputations(limit);
    }),
});
