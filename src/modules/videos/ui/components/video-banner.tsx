import { AlertTriangle } from "lucide-react";
import type { VideoGetOneOutput } from "../../types";

interface VideoBannerProps {
  status: VideoGetOneOutput["muxStatus"];
}

export const VideoBanner = ({ status }: VideoBannerProps) => {
  if (status === "ready") {
    return null;
  }

  return (
    <div className="flex items-center gap-2 rounded-b-xl bg-yellow-400 px-3 py-2">
      <AlertTriangle className="size-4 shrink-0 text-black" />

      <p className="line-clamp-1 text-xs font-medium text-black sm:text-sm">
        This video is still being processed. Quality may improve shortly.
      </p>
    </div>
  );
};