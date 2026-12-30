
"use client";

import { Suspense, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import {
  Lock,
  Globe2,
  Copy,
  Check,
  MoreVertical,
  Trash2,
  ImagePlus,
  RotateCcw,
} from "lucide-react";

import { trpc } from "@/trpc/client";
import { videoUpdateSchema } from "@/database/schema";
import { snakeCaseToTitle } from "@/lib/utils";

import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { VideoPlayer } from "@/modules/videos/ui/components/video-player";

import { toast } from "sonner";

import Image from "next/image";
import { THUMBNAIL_FALLBACK } from "@/modules/videos/constants";
import { ThumbnailUploadModal } from "@/modules/studio/ui/components/thumbnail-upload-modal";
import { appUrl } from "@/constants";

interface FormSectionProps {
  videoId: string;
}

export const FormSection = ({ videoId }: FormSectionProps) => {
  return (
    <Suspense fallback={<Skeleton className="h-[400px] w-full" />}>
      <ErrorBoundary fallback={<p>Error loading video details.</p>}>
        <FormSectionSuspense videoId={videoId} />
      </ErrorBoundary>
    </Suspense>
  );
};

const FormSectionSuspense = ({ videoId }: FormSectionProps) => {
  const router = useRouter();
  const utils = trpc.useUtils();

  const [video] = trpc.studio.getOne.useSuspenseQuery({
    id: videoId,
  });

  const [categories] = trpc.categories.getMany.useSuspenseQuery();

  const [isCopied, setIsCopied] = useState(false);
  const [isThumbnailUploadModalOpen, setIsThumbnailUploadModalOpen] = useState(false);

  const form = useForm<z.infer<typeof videoUpdateSchema>>({
    resolver: zodResolver(videoUpdateSchema),
    defaultValues: {
      id: video.id,
      title: video.title,
      description: video.description || "",
      categoryId: video.categoryId ?? undefined,
      visibility: video.visibility,
    },
  });

  // Update video mutation
  const update = trpc.videos.update.useMutation({
    onSuccess: () => {
      void utils.studio.getMany.invalidate();
      void utils.studio.getOne.invalidate({ id: videoId });

      toast.success("Video updated successfully");
    },
    onError: () => {
      toast.error("Something went wrong");
    },
  });

  // Delete video mutation
  const remove = trpc.videos.remove.useMutation({
    onSuccess: () => {
      void utils.studio.getMany.invalidate();

      toast.success("Video deleted successfully");
      router.push("/studio");
    },
    onError: () => {
      toast.error("Something went wrong");
    },
  });

  // Restore thumbnail mutation
const restoreThumbnail = trpc.videos.restoreThumbnail.useMutation({
  onSuccess: () => {
    void utils.studio.getOne.invalidate({ id: videoId });
    void utils.studio.getMany.invalidate();

    toast.success("Thumbnail restored successfully");
  },
  onError: () => {
    toast.error("Something went wrong");
  },
});


  // Revalidate video mutation
  const revalidate = trpc.videos.revalidate.useMutation({
    onSuccess: () => {
      void utils.studio.getMany.invalidate();
      void utils.studio.getOne.invalidate({ id: videoId });

      toast.success("Video revalidated successfully");
    },
    onError: () => {
      toast.error("Something went wrong");
    },
  });


  // Submit form
  const onSubmit = (values: z.infer<typeof videoUpdateSchema>) => {
    update.mutate({
      ...values,
      id: videoId,
    });
  };

  // Copy video link
  const handleCopy = async () => {
    const url = `${appUrl}/videos/${videoId}`;

    try {
      await navigator.clipboard.writeText(url);

      setIsCopied(true);
      toast.success("Video link copied!");

      setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    } catch {
      toast.error("Unable to copy video link");
    }
  };

  return (
    <>
    <div className="flex flex-col gap-y-6 px-4">

      {/* Header and Delete Menu */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Video Details</h1>
          <p className="text-sm text-muted-foreground">
            Manage your video details.
          </p>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreVertical className="size-5" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
          <DropdownMenuItem
            disabled={revalidate.isPending}
            onClick={() => revalidate.mutate({ id: videoId })}
          >
            <RotateCcw className="mr-2 size-4" />
            {revalidate.isPending ? "Revalidating..." : "Revalidate"}
          </DropdownMenuItem>

          <DropdownMenuItem
            disabled={remove.isPending}
            onClick={() => remove.mutate({ id: videoId })}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="mr-2 size-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
        </DropdownMenu>
      </div>
      

      {/* Video Player */}
      <VideoPlayer
        playbackId={video.muxPlaybackId}
        thumbnailUrl={video.thumbnailUrl}
      />

      {/* Shareable Video URL */}
      <div className="flex items-center gap-2">
        <Input
          readOnly
          value={`${appUrl}/videos/${videoId}`}
          className="flex-1"
        />

        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={handleCopy}
        >
          {isCopied ? (
            <Check className="size-4" />
          ) : (
            <Copy className="size-4" />
          )}
        </Button>
      </div>

      {/* Video and Subtitle Status */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">
            Video Status
          </p>

          <p className="mt-1 font-medium">
            {video.muxStatus
              ? snakeCaseToTitle(video.muxStatus)
              : "Unknown"}
          </p>
        </div>

        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">
            Subtitle Status
          </p>

          <p className="mt-1 font-medium">
            {video.muxTrackStatus
              ? snakeCaseToTitle(video.muxTrackStatus)
              : "No subtitles"}
          </p>
        </div>
      </div>

      {/* Video Editing Form */}
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-y-6"
        >
          {/* Title */}
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="Add a title to your video"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Description */}
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    value={field.value ?? ""}
                    rows={5}
                    placeholder="Tell viewers about your video"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

            {/* Thumbnail */}
            <FormField
            control={form.control}
            name="thumbnailUrl"
            render={() => (
                <FormItem>
                <FormLabel>Thumbnail</FormLabel>
                <FormControl>
                    <div className="relative h-28 w-[153px] group border border-dashed border-neutral-400 p-0.5">
                    <Image
                        src={video.thumbnailUrl || THUMBNAIL_FALLBACK}
                        alt="Thumbnail"
                        fill
                        className="object-cover"
                    />
                    <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                        type="button"
                        size="icon"
                        className="absolute right-2 top-2 size-7 rounded-full bg-black/50 text-white opacity-100 transition-opacity hover:bg-black/70 md:opacity-0 md:group-hover:opacity-100"
                        >
                        <MoreVertical className="size-4" />
                        </Button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="start" side="right">
                        <DropdownMenuItem
                            onClick={() => setIsThumbnailUploadModalOpen(true)}
                            >
                            <ImagePlus className="mr-2 size-4" />
                            Change
                        </DropdownMenuItem>

                      <DropdownMenuItem
                          disabled={restoreThumbnail.isPending}
                          onClick={() => restoreThumbnail.mutate({ id: videoId })}
                        >
                          <RotateCcw className="mr-2 size-4" />
                          {restoreThumbnail.isPending ? "Restoring..." : "Restore"}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                    </DropdownMenu>
                    </div>
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />


          {/* Category */}
          <FormField
            control={form.control}
            name="categoryId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>

                <Select
                  value={field.value ?? "none"}
                  onValueChange={(value) =>
                    field.onChange(
                      value === "none" ? undefined : value
                    )
                  }
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                  </FormControl>

                  <SelectContent>
                    <SelectItem value="none">
                      Uncategorized
                    </SelectItem>

                    {categories.map((category) => (
                      <SelectItem
                        key={category.id}
                        value={category.id}
                      >
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <FormMessage />
              </FormItem>
            )}
          />

          {/* Visibility */}
          <FormField
            control={form.control}
            name="visibility"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Visibility</FormLabel>

                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select visibility" />
                    </SelectTrigger>
                  </FormControl>

                  <SelectContent>
                    <SelectItem value="public">
                      <div className="flex items-center gap-2">
                        <Globe2 className="size-4" />
                        Public
                      </div>
                    </SelectItem>

                    <SelectItem value="private">
                      <div className="flex items-center gap-2">
                        <Lock className="size-4" />
                        Private
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>

                <FormMessage />
              </FormItem>
            )}
          />

          {/* Save Button */}
          <Button
            type="submit"
            disabled={update.isPending}
            className="w-fit"
          >
            {update.isPending ? "Saving..." : "Save"}
          </Button>
        </form>
      </Form>
    </div>
        <ThumbnailUploadModal
      videoId={videoId}
      open={isThumbnailUploadModalOpen}
      onOpenChange={setIsThumbnailUploadModalOpen}
    />
    </>
  );
};
