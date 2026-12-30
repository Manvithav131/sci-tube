import { z } from "zod";
import { TRPCError } from "@trpc/server";
import {
  eq,
  getTableColumns,
  inArray,
  isNotNull,
} from "drizzle-orm";

import { db } from "@/database";
import { subscriptions, users, videos } from "@/database/schema";
import { baseProcedure, createTRPCRouter } from "@/trpc/init";

export const usersRouter = createTRPCRouter({
  getOne: baseProcedure
    .input(
      z.object({
        id: z.string().uuid(),
      }),
    )
    .query(async ({ input, ctx }) => {
      const viewerSubscriptions = db.$with("viewer_subscriptions").as(
        db
          .select({
            creatorId: subscriptions.creatorId,
          })
          .from(subscriptions)
          .where(
            inArray(
              subscriptions.viewerId,
              db
                .select({ id: users.id })
                .from(users)
                .where(
                  inArray(
                    users.clerkId,
                    ctx.clerkUserId ? [ctx.clerkUserId] : [],
                  ),
                ),
            ),
          ),
      );

      const [existingUser] = await db
        .with(viewerSubscriptions)
        .select({
          ...getTableColumns(users),
          viewerSubscribed: isNotNull(
            viewerSubscriptions.creatorId,
          ).mapWith(Boolean),
          videoCount: db.$count(videos, eq(videos.userId, users.id)),
          subscriberCount: db.$count(
            subscriptions,
            eq(subscriptions.creatorId, users.id),
          ),
        })
        .from(users)
        .leftJoin(
          viewerSubscriptions,
          eq(viewerSubscriptions.creatorId, users.id),
        )
        .where(eq(users.id, input.id));

      if (!existingUser) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      return existingUser;
    }),
});