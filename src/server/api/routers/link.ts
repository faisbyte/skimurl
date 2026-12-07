import { TRPCError } from "@trpc/server";
import { and, count, desc, eq } from "drizzle-orm";
import { z } from "zod";

import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
} from "~/server/api/trpc";
import { getLinkStats, getOverview } from "~/server/analytics";
import { clicks, links } from "~/server/db/schema";
import { claimLinks, createLink, LinkError } from "~/server/links";

const ERROR_CODES = {
  INVALID_URL: "BAD_REQUEST",
  INVALID_ALIAS: "BAD_REQUEST",
  ALIAS_TAKEN: "CONFLICT",
  SLUG_EXHAUSTED: "INTERNAL_SERVER_ERROR",
} as const;

async function withLinkErrors<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof LinkError) {
      throw new TRPCError({
        code: ERROR_CODES[error.code],
        message: error.message,
      });
    }
    throw error;
  }
}

const rangeInput = z.object({
  days: z.union([z.literal(7), z.literal(30), z.literal(90)]),
});

export const linkRouter = createTRPCRouter({
  create: protectedProcedure
    .input(
      z.object({
        url: z.string().max(4096),
        alias: z.string().max(64).optional(),
      }),
    )
    .mutation(({ ctx, input }) =>
      withLinkErrors(() => createLink(ctx.db, ctx.session.user.id, input)),
    ),

  /** Shorten without an account. The claim token lets the guest keep the link later. */
  createGuest: publicProcedure
    .input(z.object({ url: z.string().max(4096) }))
    .mutation(async ({ ctx, input }) => {
      const link = await withLinkErrors(() => createLink(ctx.db, null, input));
      return { slug: link.slug, url: link.url, claimToken: link.claimToken! };
    }),

  claim: protectedProcedure
    .input(z.object({ tokens: z.array(z.string().max(64)).max(100) }))
    .mutation(async ({ ctx, input }) => ({
      claimed: await claimLinks(ctx.db, ctx.session.user.id, input.tokens),
    })),

  list: protectedProcedure.query(({ ctx }) =>
    ctx.db
      .select({
        id: links.id,
        slug: links.slug,
        url: links.url,
        createdAt: links.createdAt,
        clicks: count(clicks.id),
      })
      .from(links)
      .leftJoin(clicks, eq(clicks.linkId, links.id))
      .where(eq(links.userId, ctx.session.user.id))
      .groupBy(links.id)
      .orderBy(desc(links.createdAt), desc(links.id)),
  ),

  delete: protectedProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      const deleted = await ctx.db
        .delete(links)
        .where(
          and(eq(links.id, input.id), eq(links.userId, ctx.session.user.id)),
        )
        .returning({ id: links.id });
      if (deleted.length === 0) throw new TRPCError({ code: "NOT_FOUND" });
      return { id: input.id };
    }),

  stats: protectedProcedure
    .input(rangeInput.extend({ id: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const stats = await getLinkStats(ctx.db, ctx.session.user.id, input.id, {
        days: input.days,
      });
      if (!stats) throw new TRPCError({ code: "NOT_FOUND" });
      return stats;
    }),

  overview: protectedProcedure
    .input(rangeInput)
    .query(({ ctx, input }) =>
      getOverview(ctx.db, ctx.session.user.id, { days: input.days }),
    ),
});
