import { VideoSection } from "@/modules/videos/ui/sections/video-section";
import { CommentSection } from "@/modules/videos/ui/sections/comment-section";
import { SuggestionsSection } from "@/modules/videos/ui/sections/suggestions-section";

interface VideoViewProps {
  videoId: string;
}

export const VideoView = ({ videoId }: VideoViewProps) => {
  return (
    <div className="mx-auto mb-10 flex w-full max-w-[1700px] flex-col px-2.5 pt-4">
      <p>Video ID: {videoId}</p>

      <div className="flex flex-col gap-6 xl:flex-row">
        <div className="min-w-0 flex-1">
          <VideoSection videoId={videoId} />
          <SuggestionsSection videoId={videoId} />
          <CommentSection videoId={videoId} />
        </div>
      </div>
    </div>
  );
};