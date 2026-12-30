
import { HydrateClient } from "@/trpc/server";
import { VideosSection } from "@/modules/studio/ui/sections/videos-section";

export const dynamic = "force-dynamic";

const StudioPage = () => {
  return (
    <HydrateClient>
      <div className="flex flex-col gap-y-6">
        <div>
          <h1 className="text-2xl font-bold">Content</h1>
          <p className="text-sm text-muted-foreground">
            Manage your videos.
          </p>
        </div>

        <VideosSection />
      </div>
    </HydrateClient>
  );
};

export default StudioPage;
