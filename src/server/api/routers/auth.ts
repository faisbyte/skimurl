import { TRPCError } from "@trpc/server";

import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import {
  AccountError,
  credentialsSchema,
  registerUser,
} from "~/server/auth/accounts";

export const authRouter = createTRPCRouter({
  register: publicProcedure
    .input(credentialsSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        return await registerUser(ctx.db, input);
      } catch (error) {
        if (error instanceof AccountError) {
          throw new TRPCError({ code: "CONFLICT", message: error.message });
        }
        throw error;
      }
    }),
});
