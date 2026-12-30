"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Video, LogOut } from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";

export const MainSection = () => {
  const pathname = usePathname();

  return (
    <SidebarGroup>
      <SidebarGroupContent>
<SidebarMenu>
  <SidebarMenuItem>
    <SidebarMenuButton
      asChild
      tooltip="Content"
      isActive={pathname === "/studio"}
    >
      <Link prefetch href="/studio">
        <Video />
        <span>Content</span>
      </Link>
    </SidebarMenuButton>
  </SidebarMenuItem>
</SidebarMenu>

<SidebarSeparator />

    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          asChild
          tooltip="Exit Studio"
          isActive={pathname === "/"}
        >
          <Link prefetch href="/">
            <LogOut />
            <span>Exit Studio</span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
};