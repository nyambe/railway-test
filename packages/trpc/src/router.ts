import { createTRPCRouter } from "./init.js";
import { computationRouter } from "./routers/computation.router.js";

export const appRouter = createTRPCRouter({
  computation: computationRouter,
});

export type AppRouter = typeof appRouter;
