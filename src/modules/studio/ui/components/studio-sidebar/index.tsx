import { MainSection } from "./main-section";
import {
  Sidebar,
  SidebarContent,
} from "@/components/ui/sidebar";

import { StudioSidebarHeader } from "./studio-sidebar-header";

export const StudioSidebar = () => {
  return (
    <Sidebar
      variant="sidebar"
      collapsible="icon"
      className="z-40 border-none pt-16"
    >
      <SidebarContent className="bg-background">
        <StudioSidebarHeader />
        <MainSection />
      </SidebarContent>
    </Sidebar>
  );
};