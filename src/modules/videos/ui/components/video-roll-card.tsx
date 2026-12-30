"use client";
import Link from "next/link";
import { useMemo } from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { UserInfo } from "@/components/user-info";
import { UserAvatar } from "@/components/user-avatar";

import { VideoMenu } from "./video-menu";

import type { VideoGetManyOutput } from "@/modules/videos/types";

import {
  VideoThumbnail,
  VideoThumbnailSkeleton,
} from "./video-thumbnail";

const videoRollCardVariants = cva(
  "group flex min-w-0",
  {
    variants: {
      size: {
        default: "gap-4",
        compact: "gap-2",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

const videoRollCardThumbnailVariants = cva(
  "relative flex-none",
  {
    variants: {
      size: {
        default: "w-[38%]",
        compact: "w-[168px]",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

interface VideoRollCardProps
  extends VariantProps<typeof videoRollCardVariants> {
  data: VideoGetManyOutput;
  onRemove?: () => void;
}


export const VideoRollCardSkeleton = ({
  size,
}: VariantProps<typeof videoRollCardVariants>) => {
  return (
    <div className={cn(videoRollCardVariants({ size }))}>
      <div className={cn(videoRollCardThumbnailVariants({ size }))}>
        <VideoThumbnailSkeleton />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-x-2">
          <div className="flex-1 min-w-0">
            <Skeleton
              className={cn(
                "h-5 w-[40%]",
                size === "compact" && "h-4",
              )}
            />
          </div>
        </div>

        {size === "default" && (
          <>
            <Skeleton className="mt-1 h-4 w-[20%]" />

            <div className="my-3 flex items-center gap-2">
              <Skeleton className="size-8 rounded-full" />
              <Skeleton className="h-4 w-24" />
            </div>

            <Skeleton className="mt-1 h-4 w-full" />
            <Skeleton className="mt-1 h-4 w-2/3" />
          </>
        )}

        {size === "compact" && (
          <>
            <Skeleton className="mt-1 h-4 w-24" />
            <Skeleton className="mt-1 h-4 w-20" />
          </>
        )}
      </div>

      <div className="flex-none">
        <Skeleton className="size-6 rounded-full" />
      </div>
    </div>
  );
};


export const VideoRollCard = ({
  data,
  size,
  onRemove,
}: VideoRollCardProps) => {
  const compactViews = useMemo(
    () =>
      Intl.NumberFormat("en", {
        notation: "compact",
      }).format(data.viewCount),
    [data.viewCount],
  );

  const compactLikes = useMemo(
    () =>
      Intl.NumberFormat("en", {
        notation: "compact",
      }).format(data.likeCount),
    [data.likeCount],
  );

  return (
    <div className={cn(videoRollCardVariants({ size }))}>
      <Link prefetch
        href={`/videos/${data.id}`}
        className={cn(videoRollCardThumbnailVariants({ size }))}
      >
        <VideoThumbnail
          imageUrl={data.thumbnailUrl}
          previewUrl={data.previewUrl}
          duration={data.duration}
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-x-2">
          <Link prefetch
            href={`/videos/${data.id}`}
            className="min-w-0 flex-1"
          >
            <h3
              className={cn(
                "line-clamp-2 font-medium",
                size === "compact" ? "text-sm" : "text-base",
              )}
            >
              {data.title}
            </h3>
          </Link>

          {size === "default" && (
            <p className="mt-1 text-xs text-muted-foreground">
              {compactViews} views · {compactLikes} likes
            </p>
          )}
        </div>

        {size === "default" && (
          <>
            <Link prefetch
              href={`/users/${data.user.id}`}
              className="my-3 flex items-center gap-2"
            >
              <UserAvatar
                size="sm"
                imageUrl={data.user.imageUrl}
                name={data.user.name}
              />
              <UserInfo
                size="sm"
                name={data.user.name}
              />
            </Link>

            <Tooltip>
              <TooltipTrigger asChild>
                <p className="mt-1 line-clamp-2 w-fit text-xs text-muted-foreground">
                  {data.description ?? "No description"}
                </p>
              </TooltipTrigger>
              <TooltipContent
                side="bottom"
                align="center"
                className="bg-black/70"
              >
                {data.description ?? "No description"}
              </TooltipContent>
            </Tooltip>
          </>
        )}

        {size === "compact" && (
          <>
            <Link prefetch href={`/users/${data.user.id}`}>
              <UserInfo
                size="sm"
                name={data.user.name}
              />
            </Link>

            <p className="mt-1 text-xs text-muted-foreground">
              {compactViews} views · {compactLikes} likes
            </p>
          </>
        )}
      </div>

      <div className="flex-none">
        <VideoMenu videoId={data.id} onRemove={onRemove} />
      </div>
    </div>
  );
};