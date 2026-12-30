"use client";

import Link from "next/link";
import { useMemo } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/user-avatar";
import { UserInfo } from "@/components/user-info";

import type { VideoGetManyOutput } from "@/modules/videos/types";

import { VideoThumbnail } from "./video-thumbnail";
import { VideoMenu } from "./video-menu";

interface VideoGridCardProps {
  data: VideoGetManyOutput;
  onRemove?: () => void;
}

export const VideoGridCardSkeleton = () => {
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="relative w-full aspect-video">
        <Skeleton className="size-full rounded-xl" />
      </div>

      <div className="flex gap-3">
        <Skeleton className="size-10 shrink-0 rounded-full" />

        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-[90%]" />
          <Skeleton className="h-4 w-[60%]" />
        </div>
      </div>
    </div>
  );
};

export const VideoGridCard = ({
  data,
  onRemove,
}: VideoGridCardProps) => {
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
    <div className="flex w-full flex-col gap-3">
      <Link prefetch href={`/videos/${data.id}`}>
        <VideoThumbnail
          imageUrl={data.thumbnailUrl}
          previewUrl={data.previewUrl}
          duration={data.duration}
        />
      </Link>

      <div className="flex min-w-0 gap-3">
        <Link prefetch href={`/users/${data.user.id}`}>
          <UserAvatar
            size="default"
            imageUrl={data.user.imageUrl}
            name={data.user.name}
          />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col">
          <Link prefetch href={`/videos/${data.id}`}>
            <h3 className="line-clamp-2 text-sm font-medium">
              {data.title}
            </h3>
          </Link>

          <Link prefetch href={`/users/${data.user.id}`}>
            <UserInfo
              size="sm"
              name={data.user.name}
            />
          </Link>

          <p className="mt-1 text-xs text-muted-foreground">
            {compactViews} views · {compactLikes} likes
          </p>
        </div>

        <div className="shrink-0">
          <VideoMenu videoId={data.id} onRemove={onRemove} />
        </div>
      </div>
    </div>
  );
};