"use client";

import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { trpc } from "@/trpc/client";
import { VideoPlayer, VideoPlayerSkeleton } from "@/modules/videos/ui/components/video-player";
import { VideoBanner } from "@/modules/videos/ui/components/video-banner";
import { VideoTopRow, VideoTopRowSkeleton } from "@/modules/videos/ui/components/video-top-row";
import { useAuth } from "@clerk/nextjs";


interface VideoSectionProps {
  videoId: string;
}

export const VideoSectionSkeleton = () => {
  return (
    <>
      <VideoPlayerSkeleton />
      <VideoTopRowSkeleton />
    </>
  );
};

export const VideoSection = ({ videoId }: VideoSectionProps) => {
  return (
    <Suspense fallback={<VideoSectionSkeleton />}>
      <ErrorBoundary fallback={<p>Something went wrong.</p>}>
        <VideoSectionSuspense videoId={videoId} />
      </ErrorBoundary>
    </Suspense>
  );
};

const VideoSectionSuspense = ({ videoId }: VideoSectionProps) => {
  const [video] = trpc.videos.getOnePublic.useSuspenseQuery({
    id: videoId,
  });
  const { isSignedIn } = useAuth();
  const utils = trpc.useUtils();

  const createView = trpc.videoViews.create.useMutation({
    onSuccess: () => {
      utils.videos.getOnePublic.invalidate({ id: videoId });
    },
  });
  const handlePlay = () => {
  if (!isSignedIn) {
    return;
  }

  createView.mutate({
    videoId,
  });
};

 return (
    <>
  <div className="relative aspect-video overflow-hidden rounded-xl bg-black">
    <VideoPlayer
      playbackId={video.muxPlaybackId}
      thumbnailUrl={video.thumbnailUrl}
      onPlay={handlePlay}
    />
  </div>
  <VideoBanner status={video.muxStatus} />
  <VideoTopRow video={video} />
  </>
);
};