
import Image from "next/image";

import { formatDuration } from "@/lib/utils";

import { Skeleton } from "@/components/ui/skeleton";

interface VideoThumbnailProps {
  imageUrl?: string | null;
  previewUrl?: string | null;
  duration: number;
}

export const VideoThumbnail = ({
  imageUrl,
  previewUrl,
  duration,
}: VideoThumbnailProps) => {
  return (
    <div className="relative group">
      <div className="relative w-full overflow-hidden rounded-xl aspect-video">
        <Image
          src={imageUrl || "/placeholder.svg"}
          alt="Video thumbnail"
          fill
          className="size-full object-cover group-hover:opacity-0 transition-opacity"
        />

        {previewUrl && (
          <Image
            src={previewUrl}
            alt="Video preview"
            fill
            unoptimized
            className="size-full object-cover opacity-0 group-hover:opacity-100 transition-opacity"
          />
        )}

        <div className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs font-medium text-white">
          {formatDuration(duration)}
        </div>
      </div>
    </div>
  );
};

export const VideoThumbnailSkeleton = () => {
  return (
    <div className="relative w-full overflow-hidden rounded-xl aspect-video">
      <Skeleton className="size-full" />
    </div>
  );
};