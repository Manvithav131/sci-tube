
import type { VideoGetOneOutput } from "../../types";
import Link from "next/link";
import { UserAvatar } from "@/components/user-avatar";
import { useAuth } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { SubscriptionButton } from "@/modules/subscriptions/ui/components/subscription-button";
import { UserInfo } from "@/components/user-info";
import { useSubscription } from "@/modules/subscriptions/hooks/use-subscription";

interface VideoOwnerProps {
  user: VideoGetOneOutput["user"];
  videoId: string;
}

export const VideoOwner = ({ user, videoId }: VideoOwnerProps) => {
  const { userId,  isLoaded  } = useAuth();
  const isOwner = userId === user.clerkId;

  const { isPending, onClick } = useSubscription({
    userId: user.id,
    isSubscribed: user.viewerSubscribed,
    fromVideoId: videoId,
  });

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <Link prefetch href={`/users/${user.id}`}>
        <UserAvatar
          size="lg"
          imageUrl={user.imageUrl}
          name={user.name}
        />
        <div>
          <UserInfo name={user.name} size="lg" />
          <p className="text-sm text-muted-foreground line-clamp-1">
            {user.subscriberCount} subscribers
          </p>
        </div>
      </Link>

      {isOwner && (
        <Button asChild variant="secondary" className="rounded-full">
          <Link prefetch href={`/studio/videos/${videoId}`}>
            Edit video
          </Link>
        </Button>
      )}

      {!isOwner && (
        <SubscriptionButton
          onClick={onClick}
          disabled={isPending || !isLoaded}
          isSubscribed={user.viewerSubscribed}
          className="flex-none"
        />
      )}
    </div>
  );
};
