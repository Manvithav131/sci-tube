
import {
  createTRPCRouter,
  protectedProcedure,
  baseProcedure,
} from "@/trpc/init";
import { z } from "zod";
import { db } from "@/database";
import {
  comments,
  users,
  commentReactions,
} from "@/database/schema";
import {
  and,
  count,
  desc,
  eq,
  getTableColumns,
  inArray,
  isNull,
  isNotNull,
  lt,
  or,
} from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const commentsRouter = createTRPCRouter({
  create: protectedProcedure
    .input(
      z.object({
        videoId: z.string().uuid(),
        value: z.string(),
        parentId: z.string().uuid().nullish(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.user.id;
      const { videoId, value, parentId } = input;

      const [existingComment] = await db
        .select()
        .from(comments)
        .where(
          inArray(
            comments.id,
            parentId ? [parentId] : [],
          ),
        );

      if (parentId && !existingComment) {
        throw new TRPCError({
          code: "NOT_FOUND",
        });
      }

      if (existingComment && existingComment.parentId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
        });
      }

      const [createdComment] = await db
        .insert(comments)
        .values({
          userId,
          videoId,
          value,
          parentId: parentId ?? null,
        })
        .returning();

      return createdComment;
    }),

  getMany: baseProcedure
    .input(
      z.object({
        videoId: z.string().uuid(),
        parentId: z.string().uuid().nullish(),
        cursor: z
          .object({
            id: z.string().uuid(),
            updatedAt: z.date(),
          })
          .nullish(),
        limit: z.number().min(1).max(100),
      }),
    )
    .query(async ({ input, ctx }) => {
      const { videoId, parentId, cursor, limit } = input;

      const [user] = await db
        .select()
        .from(users)
        .where(
          inArray(
            users.clerkId,
            ctx.clerkUserId ? [ctx.clerkUserId] : [],
          ),
        );

      const viewerReactions = db.$with("viewer_reactions").as(
        db
          .select({
            commentId: commentReactions.commentId,
            type: commentReactions.type,
          })
          .from(commentReactions)
          .where(
            inArray(
              commentReactions.userId,
              user ? [user.id] : [],
            ),
          ),
      );

      const replies = db.$with("replies").as(
        db
          .select({
            parentId: comments.parentId,
            count: count(comments.id).as("count"),
          })
          .from(comments)
          .where(isNotNull(comments.parentId))
          .groupBy(comments.parentId),
      );

      const [data, totalData] = await Promise.all([
        db
          .with(viewerReactions, replies)
          .select({
            ...getTableColumns(comments),
            user: users,
            likeCount: db.$count(
              commentReactions,
              and(
                eq(commentReactions.type, "like"),
                eq(commentReactions.commentId, comments.id),
              ),
            ),
            viewerReaction: viewerReactions.type,
            replyCount: replies.count,
            dislikeCount: db.$count(
              commentReactions,
              and(
                eq(commentReactions.type, "dislike"),
                eq(commentReactions.commentId, comments.id),
              ),
            ),
          })
          .from(comments)
          .innerJoin(users, eq(comments.userId, users.id))
          .leftJoin(
            viewerReactions,
            eq(viewerReactions.commentId, comments.id),
          )
          .leftJoin(
            replies,
            eq(replies.parentId, comments.id),
          )
          .where(
            and(
              eq(comments.videoId, videoId),
              parentId
                ? eq(comments.parentId, parentId)
                : isNull(comments.parentId),
              cursor
                ? or(
                    lt(comments.updatedAt, cursor.updatedAt),
                    and(
                      eq(comments.updatedAt, cursor.updatedAt),
                      lt(comments.id, cursor.id),
                    ),
                  )
                : undefined,
            ),
          )
          .orderBy(desc(comments.updatedAt), desc(comments.id))
          .limit(limit + 1),

        db
          .select({
            count: count(),
          })
          .from(comments)
          .where(
            and(
              eq(comments.videoId, videoId),
              parentId
                ? eq(comments.parentId, parentId)
                : isNull(comments.parentId),
            ),
          ),
      ]);

      const hasMore = data.length > limit;
      const items = hasMore ? data.slice(0, limit) : data;
      const lastItem = items[items.length - 1];

      const nextCursor =
        hasMore && lastItem
          ? {
              id: lastItem.id,
              updatedAt: lastItem.updatedAt,
            }
          : null;

      return {
        items,
        nextCursor,
        totalCount: totalData[0].count,
      };
    }),

  remove: protectedProcedure
    .input(
      z.object({
        id: z.string().uuid(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.user.id;

      const [deletedComment] = await db
        .delete(comments)
        .where(
          and(
            eq(comments.id, input.id),
            eq(comments.userId, userId),
          ),
        )
        .returning();

      if (!deletedComment) {
        throw new TRPCError({
          code: "NOT_FOUND",
        });
      }

      return deletedComment;
    }),
});
