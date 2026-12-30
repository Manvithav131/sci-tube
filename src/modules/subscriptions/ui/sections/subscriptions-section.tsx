"use client";

import Link from "next/link";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { toast } from "sonner";

import { DEFAULT_LIMIT } from "@/constants";
import { trpc } from "@/trpc/client";
import { InfiniteScroll } from "@/components/infinite-scroll";

import {
  SubscriptionItem,
  SubscriptionItemSkeleton,
} from "../components/subscription-item";

export const SubscriptionsSection = () => {
  return (
    <Suspense fallback={<SubscriptionsSectionSkeleton />}>
      <ErrorBoundary fallback={<p>Error</p>}>
        <SubscriptionsSectionSuspense />
      </ErrorBoundary>
    </Suspense>
  );
};

const SubscriptionsSectionSkeleton = () => {
  return (
    <div className="flex flex-col gap-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <SubscriptionItemSkeleton key={index} />
      ))}
    </div>
  );
};

const SubscriptionsSectionSuspense = () => {
  const utils = trpc.useUtils();

  const [subscriptions, query] =
    trpc.subscriptions.getMany.useSuspenseInfiniteQuery(
      { limit: DEFAULT_LIMIT },
      { getNextPageParam: (lastPage) => lastPage.nextCursor },
    );

  const unsubscribe = trpc.subscriptions.remove.useMutation({
    onSuccess: (data) => {
      toast.success("Unsubscribed");
      utils.users.getOne.invalidate({ id: data.creatorId });
      utils.subscriptions.getMany.invalidate();
      utils.videos.getManySubscribed.invalidate();
    },
    onError: () => {
      toast.error("Something went wrong");
    },
  });

  const items = subscriptions.pages.flatMap((page) => page.items);

  return (
    <>
      <div className="flex flex-col gap-4">
        {items.map((subscription) => (
          <Link
            prefetch
            key={subscription.creatorId}
            href={`/users/${subscription.user.id}`}
          >
            <SubscriptionItem
              name={subscription.user.name}
              imageUrl={subscription.user.imageUrl}
              subscriberCount={subscription.user.subscriberCount}
              onUnsubscribe={() => {
                unsubscribe.mutate({ userId: subscription.creatorId });
              }}
              disabled={
                unsubscribe.isPending &&
                unsubscribe.variables?.userId === subscription.creatorId
              }
            />
          </Link>
        ))}
      </div>
      <InfiniteScroll
        hasNextPage={query.hasNextPage}
        isFetchingNextPage={query.isFetchingNextPage}
        fetchNextPage={query.fetchNextPage}
      />
    </>
  );
};