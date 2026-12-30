import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

import { UserAvatar } from "@/components/user-avatar";
import type { CommentsGetManyOutput } from "../../types";

import { useAuth, useClerk } from "@clerk/nextjs";
import {
  MoreVertical,
  MessageSquare,
  Trash2,
  ThumbsUp,
  ThumbsDown,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { toast } from "sonner";

import { trpc } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { cn } from "@/lib/utils";

import { useState } from "react";

import { CommentForm } from "./comment-form";
import { CommentReplies } from "./comment-replies";

interface CommentItemProps {
  comment: CommentsGetManyOutput["items"][number];
  variant?: "comment" | "reply";
}

export const CommentItem = ({
  comment,
  variant = "comment",
}: CommentItemProps) => {
    const [isReplyOpen, setIsReplyOpen] = useState(false);
    const [isRepliesOpen, setIsRepliesOpen] = useState(false);
      const { userId } = useAuth();
  const clerk = useClerk();
  const utils = trpc.useUtils();

  const remove = trpc.comments.remove.useMutation({
    onSuccess: () => {
      toast.success("Comment deleted");
      utils.comments.getMany.invalidate({
        videoId: comment.videoId,
      });
    },
    onError: (error) => {
      toast.error("Something went wrong");

      if (error.data?.code === "UNAUTHORIZED") {
        clerk.openSignIn();
      }
    },
  });
  const like = trpc.commentReactions.like.useMutation({
  onSuccess: () => {
    utils.comments.getMany.invalidate({
      videoId: comment.videoId,
    });
  },
  onError: (error) => {
    toast.error("Something went wrong");

    if (error.data?.code === "UNAUTHORIZED") {
      clerk.openSignIn();
    }
  },
});

const dislike = trpc.commentReactions.dislike.useMutation({
  onSuccess: () => {
    utils.comments.getMany.invalidate({
      videoId: comment.videoId,
    });
  },
  onError: (error) => {
    toast.error("Something went wrong");

    if (error.data?.code === "UNAUTHORIZED") {
      clerk.openSignIn();
    }
  },
});
  return (
    <div>
      <div className="flex gap-4">
        <Link prefetch href={`/users/${comment.userId}`}>
          <UserAvatar
            size={variant === "comment" ? "lg" : "sm"}
            imageUrl={comment.user.imageUrl}
            name={comment.user.name ?? "User"}
          />
        </Link>

        <div className="flex-1 min-w-0">
          <Link prefetch href={`/users/${comment.userId}`}>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-sm font-medium">
                {comment.user.name}
              </span>

              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(comment.createdAt, {
                  addSuffix: true,
                })}
              </span>
            </div>
          </Link>

          <p className="text-sm">{comment.value}</p>
          <div className="mt-1 flex items-center gap-2">
            <div className="flex items-center">
                <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    disabled={like.isPending}
                    onClick={() => like.mutate({ commentId: comment.id })}
                    >
                <ThumbsUp
                    className={cn(
                        "size-4",
                        comment.viewerReaction === "like" && "fill-black",
                    )}
                    />
                </Button>

                <span className="text-xs text-muted-foreground">
                    {comment.likeCount}
                </span>
            </div>

            <div className="flex items-center">
                <Button
                variant="ghost"
                size="icon"
                className="size-8"
                disabled={dislike.isPending}
                onClick={() => dislike.mutate({ commentId: comment.id })}
                >
                <ThumbsDown
                    className={cn(
                        "size-4",
                        comment.viewerReaction === "dislike" && "fill-black",
                    )}
                    />
                </Button>

                <span className="text-xs text-muted-foreground">
                    {comment.dislikeCount}
                </span>
            </div>
            {comment.replyCount > 0 && variant === "comment" && (
                <div className="pl-14">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsRepliesOpen((current) => !current)}
                        >
                        {isRepliesOpen ? (
                            <ChevronUp className="size-4" />
                            ) : (
                            <ChevronDown className="size-4" />
                            )}
                            {comment.replyCount} replies
                        
                        </Button>
                        {isRepliesOpen &&
                            comment.replyCount > 0 &&
                            variant === "comment" && (
                                <CommentReplies
                                parentId={comment.id}
                                videoId={comment.videoId}
                                />
                            )}
                </div>
                )}
            </div>
            {variant === "comment" && (
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-8"
                    onClick={() => setIsReplyOpen(true)}
                >
                    Reply
                </Button>
                )}
                {isReplyOpen && variant === "comment" && (
                    <div className="mt-4 pl-14">
                        <CommentForm
                        videoId={comment.videoId}
                        variant="reply"
                        parentId={comment.id}
                        onSuccess={() => {
                            setIsReplyOpen(false);
                            setIsRepliesOpen(true);
                        }}
                        onCancel={() => setIsReplyOpen(false)}
                        />
                    </div>
                    )}
        </div>
            {comment.user.clerkId === userId && (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                >
                    <MoreVertical />
                </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end">
                <DropdownMenuItem>
                    <MessageSquare className="size-4" />
                    Reply
                </DropdownMenuItem>

                <DropdownMenuItem
                    onClick={() => remove.mutate({ id: comment.id })}
                >
                    <Trash2 className="size-4" />
                    Delete
                </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            )}
      </div>
    </div>
  );
};