"use client";

import { createTRPCReact } from "@trpc/react-query";
import type { AppRouter } from "@emma-legal/trpc";

export const trpc = createTRPCReact<AppRouter>();
