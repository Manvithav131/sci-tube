import { Show } from "@clerk/nextjs";

import { MainSection } from "./main-section";
import { Separator } from "@/components/ui/separator";
import { PersonalSection } from "./personal-section";
import { SubscriptionsSection } from "./subscriptions-section";
import {
  Sidebar,
  SidebarContent,
} from "@/components/ui/sidebar";

export const HomeSidebar = () => {
  return (
    <Sidebar
      variant="sidebar"
      collapsible="icon"
      className="z-40 border-none pt-16"
    >
      <SidebarContent className="bg-background">
        <MainSection />
        <Separator />
        <PersonalSection />
        <Show when="signed-in">
          <>
            <Separator />
            <SubscriptionsSection />
          </>
        </Show>
      </SidebarContent>
    </Sidebar>
  );
};