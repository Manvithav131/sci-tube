
"use client";

import { Button } from "@/components/ui/button";
import { Loader2, Plus } from "lucide-react";
import { trpc } from "@/trpc/client";
import { toast } from "sonner";
import { ResponsiveDialog } from "@/components/responsive-dialog";
import { StudioUploader } from "./studio-uploader";
import { useRouter } from "next/navigation";

export const StudioUploadModal = () => {
  const utils = trpc.useUtils();
  const router = useRouter();

  const create = trpc.videos.create.useMutation({
    onSuccess: () => {
      void utils.studio.getMany.invalidate();
      toast.success("Video created");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return (
    <>
      <Button
        variant="secondary"
        disabled={create.isPending}
        onClick={() => create.mutate()}
      >
        {create.isPending ? (
          <Loader2 className="mr-2 size-4 animate-spin" />
        ) : (
          <Plus className="mr-2 size-4" />
        )}
        Create
      </Button>

      <ResponsiveDialog
        title="Upload a video"
        open={!!create.data}
        onOpenChange={() => create.reset()}
      >
        {create.data?.url && (
          <StudioUploader
            endpoint={create.data.url}
            onSuccess={() => {
              if (!create.data?.id) return;

              const videoId = create.data.id;
              create.reset();
              router.push(`/studio/videos/${videoId}`);
            }}
          />
        )}
      </ResponsiveDialog>
    </>
  );
};
