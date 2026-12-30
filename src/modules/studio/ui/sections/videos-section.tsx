
"use client";

import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { Lock, Globe2 } from "lucide-react";

import { trpc } from "@/trpc/client";
import { InfiniteScroll } from "@/components/infinite-scroll";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { VideoThumbnail } from "@/modules/videos/ui/components/video-thumbnail";
import { Skeleton } from "@/components/ui/skeleton";

const formatStatus = (status: string | null) => {
  if (!status) return "Unknown";

  return status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
};


const VideosSectionSkeleton = () => {
  return (
    <div className="border-y">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-6 w-[510px]">Video</TableHead>
            <TableHead>Visibility</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Views</TableHead>
            <TableHead className="text-right">Comments</TableHead>
            <TableHead className="text-right pr-6">Likes</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 5 }).map((_, index) => (
            <TableRow key={index}>
              <TableCell className="pl-6">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-20 w-36" />
                  <div className="flex flex-col gap-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-20" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-16" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-24" />
              </TableCell>
              <TableCell className="text-right">
                <Skeleton className="ml-auto h-4 w-12" />
              </TableCell>
              <TableCell className="text-right">
                <Skeleton className="ml-auto h-4 w-12" />
              </TableCell>
              <TableCell className="text-right pr-6">
                <Skeleton className="ml-auto h-4 w-12" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export const VideosSection = () => {
  return (
    <ErrorBoundary fallback={<p>Error</p>}>
      <Suspense fallback={<VideosSectionSkeleton />}>
        <VideosSectionSuspense />
      </Suspense>
    </ErrorBoundary>
  );
};

const VideosSectionSuspense = () => {
  const [data, query] = trpc.studio.getMany.useSuspenseInfiniteQuery(
    {
      limit: 5,
    },
    {
      getNextPageParam: (lastPage) => lastPage.nextCursor,
    },
  );

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-6 w-[510px]">Video</TableHead>
            <TableHead>Visibility</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Views</TableHead>
            <TableHead className="text-right">Comments</TableHead>
            <TableHead className="text-right pr-6">Likes</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {data.pages
            .flatMap((page) => page.items)
            .map((video) => (
              <TableRow
                key={video.id}
                className="cursor-pointer"
                onClick={() => {
                  window.location.href = `/studio/videos/${video.id}`;
                }}
              >
                <TableCell className="pl-6">
                  <div className="flex items-center gap-4">
                    <div className="relative aspect-video w-36 shrink-0">
                      <VideoThumbnail
                        imageUrl={video.thumbnailUrl}
                        previewUrl={video.previewUrl}
                        duration={video.duration}
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="font-medium">
                        {video.title}
                      </span>
                      <span className="text-sm text-muted-foreground line-clamp-1">
                        {video.description || "No description"}
                      </span>
                    </div>
                  </div>
                </TableCell>

                <TableCell>
                  <div className="flex items-center gap-2">
                    {video.visibility === "public" ? (
                      <Globe2 className="size-4" />
                    ) : (
                      <Lock className="size-4" />
                    )}

                    <span className="capitalize">
                      {video.visibility}
                    </span>
                  </div>
                </TableCell>

                <TableCell>
                  {formatStatus(video.muxStatus)}
                </TableCell>

                <TableCell>
                  {formatDate(video.createdAt)}
                </TableCell>

                                <TableCell className="text-right">
                  {video.viewCount}
                </TableCell>
                <TableCell className="text-right">
                  {video.commentCount}
                </TableCell>
                <TableCell className="text-right pr-6">
                  {video.likeCount}
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>

      <InfiniteScroll
        hasNextPage={query.hasNextPage}
        isFetchingNextPage={query.isFetchingNextPage}
        fetchNextPage={query.fetchNextPage}
      />
    </>
  );
};
