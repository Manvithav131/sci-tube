"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  History,
  ThumbsUp,
  ListVideo,
} from "lucide-react";
import {
  useAuth,
  useClerk,
} from "@clerk/nextjs";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const items = [
  { title: "History", url: "/playlists/history", icon: History },
  { title: "Liked videos", url: "/playlists/liked", icon: ThumbsUp },
  { title: "All playlists", url: "/playlists", icon: ListVideo },
];

export const PersonalSection = () => {
  const { isSignedIn } = useAuth();
  const clerk = useClerk();
  const pathname = usePathname();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>You</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                tooltip={item.title}
                isActive={pathname === item.url}
              >
                <Link prefetch
                  href={item.url}
                  onClick={(e) => {
                    if (!isSignedIn) {
                      e.preventDefault();
                      clerk.openSignIn();
                    }
                  }}
                >
                  <item.icon />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
};