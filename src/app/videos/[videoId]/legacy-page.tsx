import { VideoPlayer } from "@/modules/videos/ui/components/video-player";
import { caller } from "@/trpc/server";
import { notFound } from "next/navigation";

interface VideoPageProps {
  params: Promise<{
    videoId: string;
  }>;
}

const VideoPage = async ({ params }: VideoPageProps) => {
  const { videoId } = await params;

  let video;

  try {
    video = await caller.videos.getOnePublic({
      id: videoId,
    });
  } catch {
    notFound();
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <VideoPlayer
        playbackId={video.muxPlaybackId}
        thumbnailUrl={video.thumbnailUrl}
      />

      <div>
        <h1 className="text-2xl font-bold">{video.title}</h1>

        {video.description && (
          <p className="mt-2 text-muted-foreground">
            {video.description}
          </p>
        )}
      </div>
    </main>
  );
};

export default VideoPage;