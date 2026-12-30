import { LikedVideosSection } from "../sections/liked-videos-section";

export const LikedView = () => {
  return (
    <div className="mx-auto mb-10 max-w-screen-md px-4 pt-2.5 flex flex-col gap-y-6">
      <div>
        <h1 className="text-2xl font-bold">Liked</h1>
        <p className="text-xs text-muted-foreground">
          Videos you have liked
        </p>
      </div>
      <LikedVideosSection />
    </div>
  );
};