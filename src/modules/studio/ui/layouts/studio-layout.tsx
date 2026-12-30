
import { SidebarProvider } from "@/components/ui/sidebar";
import { StudioNavBar } from "../components/studio-navbar";
import { StudioSidebar } from "../components/studio-sidebar";

interface StudioLayoutProps {
  children: React.ReactNode;
}

export function StudioLayout({ children }: StudioLayoutProps) {
  return (
    <SidebarProvider>
      <StudioNavBar />
      <div className="flex min-h-screen w-full pt-16">
        <StudioSidebar />
        <main className="min-w-0 flex-1 p-4">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
