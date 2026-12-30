"use client";

import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { UserAvatar } from "@/components/user-avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  SidebarHeader,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "@/components/ui/sidebar";

export const StudioSidebarHeader = () => {
  const { user, isLoaded } = useUser();
  const { state } = useSidebar();

  if (!isLoaded) {
    return (
      <SidebarHeader className="flex items-center justify-center gap-y-1 pb-4">
        <Skeleton className="size-28 rounded-full" />

        <div className="mt-2 flex flex-col items-center gap-y-1">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-24" />
        </div>
      </SidebarHeader>
    );
  }

  if (!user) {
    return null;
  }
  if (state === "collapsed") {
  return (
    <SidebarHeader className="flex items-center justify-center pb-4">
      <SidebarMenuItem>
        <SidebarMenuButton tooltip="Your profile" asChild>
          <Link prefetch href="/users/current">
            <UserAvatar
              imageUrl={user.imageUrl}
              name={user.fullName ?? "User"}
              size="xs"
            />
            <span className="text-sm">Your profile</span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarHeader>
  );
}

  return (
    <SidebarHeader className="flex items-center justify-center pb-4">
      <Link prefetch href="/users/current">
        <UserAvatar
          imageUrl={user.imageUrl}
          name={user.fullName ?? "User"}
          className="size-28 transition-opacity hover:opacity-80"
        />
      </Link>

      <div className="mt-2 flex flex-col items-center gap-y-1">
        <p className="text-sm font-medium">Your profile</p>
        <p className="text-xs text-muted-foreground">
          {user.fullName}
        </p>
      </div>
    </SidebarHeader>
  );
};