"use client";

import MuxPlayer from "@mux/mux-player-react";


interface VideoPlayerProps {
  playbackId: string | null;
  thumbnailUrl: string | null;
  onPlay?: () => void;
}

export const VideoPlayer = ({
  playbackId,
  thumbnailUrl,
  onPlay,
}: VideoPlayerProps) => {
  if (!playbackId) return null;

  return (
    <MuxPlayer
      playbackId={playbackId}
      thumbnailTime={0}
      onPlay={onPlay}
      streamType="on-demand"
      playerInitTime={0}
      autoPlay={false}
      accentColor="#FF2056"
      className="h-full w-full object-contain"
      style={{
        aspectRatio: "16 / 9",
      }}
      placeholder={thumbnailUrl || undefined}
    />
  );
};

export const VideoPlayerSkeleton = () => {
  return (
    <div className="aspect-video rounded-xl bg-black" />
  );
};