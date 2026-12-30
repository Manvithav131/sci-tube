
"use client";

import { useEffect, Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";

import { trpc } from "@/trpc/client";
import { DEFAULT_LIMIT } from "@/constants";

import { useIsMobile } from "@/hooks/use-mobile";
import { useIntersectionObserver } from "@/hooks/use-intersection-observer";

import {
  VideoRollCard,
  VideoRollCardSkeleton,
} from "@/modules/videos/ui/components/video-roll-card";

import {
  VideoGridCard,
  VideoGridCardSkeleton,
} from "@/modules/videos/ui/components/video-grid-card";

interface ResultsSectionProps {
  query: string | undefined;
  categoryId: string | undefined;
}

// Main results component
const ResultsSectionSuspense = ({
  query,
  categoryId,
}: ResultsSectionProps) => {
  const isMobile = useIsMobile();

  const { targetRef, isIntersecting } =
    useIntersectionObserver({
      rootMargin: "200px",
    });

  const [data, resultsQuery] =
    trpc.search.getMany.useSuspenseInfiniteQuery(
      {
        query,
        categoryId,
        limit: DEFAULT_LIMIT,
      },
      {
        getNextPageParam: (lastPage) =>
          lastPage.nextCursor,
      },
    );

  const videos = data.pages.flatMap(
    (page) => page.items,
  );

  // Infinite scrolling
  useEffect(() => {
    if (
      isIntersecting &&
      resultsQuery.hasNextPage &&
      !resultsQuery.isFetchingNextPage
    ) {
      void resultsQuery.fetchNextPage();
    }
  }, [
    isIntersecting,
    resultsQuery.hasNextPage,
    resultsQuery.isFetchingNextPage,
    resultsQuery.fetchNextPage,
  ]);

  if (videos.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No videos found.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-10">
      {isMobile ? (
        <div className="flex flex-col gap-10">
          {videos.map((video) => (
            <VideoGridCard
              key={video.id}
              data={video}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {videos.map((video) => (
            <VideoRollCard
              key={video.id}
              data={video}
              size="default"
            />
          ))}
        </div>
      )}

      {/* Loading skeletons for next page */}
      {resultsQuery.isFetchingNextPage && (
        <div className="flex flex-col gap-10">
          {isMobile ? (
            Array.from({ length: 3 }).map((_, index) => (
              <VideoGridCardSkeleton key={index} />
            ))
          ) : (
            Array.from({ length: 3 }).map((_, index) => (
              <VideoRollCardSkeleton
                key={index}
                size="default"
              />
            ))
          )}
        </div>
      )}

      <div ref={targetRef} className="h-1 w-full" />
    </div>
  );
};

// Initial loading skeleton
export const ResultsSectionSkeleton = () => {
  return (
    <div className="flex flex-col gap-10">
      {/* Desktop skeleton */}
      <div className="hidden md:flex flex-col gap-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <VideoRollCardSkeleton
            key={index}
            size="default"
          />
        ))}
      </div>

      {/* Mobile skeleton */}
      <div className="flex md:hidden flex-col gap-10">
        {Array.from({ length: 5 }).map((_, index) => (
          <VideoGridCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
};

// Suspense and ErrorBoundary wrapper
export const ResultsSection = ({
  query,
  categoryId,
}: ResultsSectionProps) => {
  return (
    <ErrorBoundary
      fallback={
        <p className="text-sm text-muted-foreground">
          Something went wrong.
        </p>
      }
    >
      <Suspense fallback={<ResultsSectionSkeleton />}>
        <ResultsSectionSuspense
          query={query}
          categoryId={categoryId}
        />
      </Suspense>
    </ErrorBoundary>
  );
};
