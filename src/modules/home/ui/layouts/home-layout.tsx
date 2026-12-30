
import { SidebarProvider } from "@/components/ui/sidebar";
import { HomeNavBar } from "../componets/home-navbar";
import { HomeSidebar } from "../componets/home-sidebar";

interface HomeLayoutProps {
  children: React.ReactNode;
}

export function HomeLayout({ children }: HomeLayoutProps) {
  return (
    <SidebarProvider>
      <HomeNavBar />
      <div className="flex min-h-screen w-full pt-16">
        <HomeSidebar />
        <main className="min-w-0 flex-1 p-4">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
