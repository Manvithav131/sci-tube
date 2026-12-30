import type { VideoGetOneOutput } from "../../types";
import { VideoReactions } from "./video-reactions";
import { VideoMenu } from "./video-menu";
import { VideoOwner } from "./video-owner";
import { Skeleton } from "@/components/ui/skeleton";

interface VideoTopRowProps {
  video: VideoGetOneOutput;
}

export const VideoTopRow = ({ video }: VideoTopRowProps) => {
  return (
    <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <h1 className="text-xl font-bold">{video.title}</h1>
      <p className="text-sm text-muted-foreground">
        {video.viewCount} views
      </p>
      <VideoOwner user={video.user} videoId={video.id} />
      <VideoReactions
          videoId={video.id}
          likes={video.likeCount}
          dislikes={video.dislikeCount}
          viewerReaction={video.viewerReaction}
        />
      <VideoMenu videoId={video.id} variant="secondary" />
    </div>
  );
};

export const VideoTopRowSkeleton = () => {
  return (
    <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-6 w-4/5" />
        <Skeleton className="h-4 w-2/5" />
      </div>

      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
        <div className="flex gap-2">
          <Skeleton className="h-9 w-20 rounded-full" />
          <Skeleton className="h-9 w-20 rounded-full" />
        </div>
        <Skeleton className="h-9 w-9 rounded-full" />
      </div>
    </div>
  );
};