import {
  createUploadthing,
  type FileRouter,
} from "uploadthing/next";

import { UploadThingError, UTApi } from "uploadthing/server";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/database";
import { users, videos } from "@/database/schema";
import { and, eq } from "drizzle-orm";

const f = createUploadthing();
const utapi = new UTApi();

export const ourFileRouter = {
  imageUploader: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 1,
    },
  })
    .input(
      z.object({
        videoId: z.string().uuid(),
      }),
    )
    .middleware(async ({ input }) => {
      const { userId: clerkUserId } = await auth();

      if (!clerkUserId) {
        throw new UploadThingError("Unauthorized");
      }

      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.clerkId, clerkUserId));

      if (!user) {
        throw new UploadThingError("Unauthorized");
      }

      return {
        userId: user.id,
        ...input,
      };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      const [video] = await db
        .select({
          thumbnailKey: videos.thumbnailKey,
        })
        .from(videos)
        .where(
          and(
            eq(videos.id, metadata.videoId),
            eq(videos.userId, metadata.userId),
          ),
        )
        .limit(1);

      if (!video) {
        await utapi.deleteFiles(file.key);
        throw new UploadThingError("Video not found");
      }

      await db
        .update(videos)
        .set({
          thumbnailUrl: file.url,
          thumbnailKey: file.key,
        })
        .where(
          and(
            eq(videos.id, metadata.videoId),
            eq(videos.userId, metadata.userId),
          ),
        );

      if (video.thumbnailKey) {
        await utapi.deleteFiles(video.thumbnailKey);
      }

      return {
        uploadedBy: metadata.userId,
      };
    }),

  bannerUploader: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 1,
    },
  })
    .middleware(async () => {
      const { userId: clerkUserId } = await auth();

      if (!clerkUserId) {
        throw new UploadThingError("Unauthorized");
      }

      const [existingUser] = await db
        .select()
        .from(users)
        .where(eq(users.clerkId, clerkUserId));

      if (!existingUser) {
        throw new UploadThingError("Unauthorized");
      }

      return {
        userId: existingUser.id,
        previousBannerKey: existingUser.bannerKey,
      };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      await db
        .update(users)
        .set({
          bannerUrl: file.url,
          bannerKey: file.key,
        })
        .where(eq(users.id, metadata.userId));

      if (metadata.previousBannerKey) {
        await utapi.deleteFiles(metadata.previousBannerKey);
      }

      return {
        uploadedBy: metadata.userId,
      };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;