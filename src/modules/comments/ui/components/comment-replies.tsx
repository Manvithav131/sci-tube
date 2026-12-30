
"use client";

import { trpc } from "@/trpc/client";
import { DEFAULT_LIMIT } from "@/constants";
import { CommentItem } from "./comment-item";
import { Button } from "@/components/ui/button";
import { Loader2, CornerDownRight } from "lucide-react";

interface CommentRepliesProps {
  parentId: string;
  videoId: string;
}

export const CommentReplies = ({
  parentId,
  videoId,
}: CommentRepliesProps) => {
  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = trpc.comments.getMany.useInfiniteQuery(
    {
      videoId,
      parentId,
      limit: DEFAULT_LIMIT,
    },
    {
      getNextPageParam: (lastPage) => lastPage.nextCursor,
    },
  );

  const replies = data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <div className="mt-2 flex flex-col gap-2 pl-14">
      {isLoading && (
        <div className="flex items-center justify-center">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {!isLoading &&
        replies.map((reply) => (
          <CommentItem
            key={reply.id}
            comment={reply}
            variant="reply"
          />
        ))}

      {hasNextPage && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
        >
          <CornerDownRight className="size-4" />
          Show more replies
        </Button>
      )}
    </div>
  );
};
