
"use client";

import { trpc } from "@/trpc/client";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { DEFAULT_LIMIT } from "@/constants";
import { VideoRollCard, VideoRollCardSkeleton } from "@/modules/videos/ui/components/video-roll-card";

interface SuggestionsSectionProps {
  videoId: string;
}

export const SuggestionsSection = ({
  videoId,
}: SuggestionsSectionProps) => {
  return (
    <Suspense fallback={<SuggestionsSectionSkeleton />}>
      <ErrorBoundary fallback={<p>Something went wrong.</p>}>
        <SuggestionsSectionSuspense videoId={videoId} />
      </ErrorBoundary>
    </Suspense>
  );
};


const SuggestionsSectionSkeleton = () => {
  return (
    <div className="space-y-3">
      {Array.from({ length: 8 }).map((_, index) => (
        <VideoRollCardSkeleton key={index} size="compact" />
      ))}
    </div>
  );
};


const SuggestionsSectionSuspense = ({
  videoId,
}: SuggestionsSectionProps) => {
  const [suggestions] =
    trpc.suggestions.getMany.useSuspenseInfiniteQuery(
      {
        videoId,
        limit: DEFAULT_LIMIT,
      },
      {
        getNextPageParam: (lastPage) => lastPage.nextCursor,
      },
    );

    return (
    <div className="flex flex-col gap-3">
        {suggestions.pages
        .flatMap((page) => page.items)
        .map((video) => (
            <VideoRollCard
            key={video.id}
            data={video}
            size="compact"
            />
        ))}
    </div>
    );
};
