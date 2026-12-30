
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import {
  VideoAssetCreatedWebhookEvent,
  VideoAssetErroredWebhookEvent,
  VideoAssetReadyWebhookEvent,
  VideoAssetDeletedWebhookEvent,
  VideoAssetTrackReadyWebhookEvent,
} from "@mux/mux-node/resources/webhooks.mjs";

import { mux } from "@/lib/mux";
import { db } from "@/database";
import { videos } from "@/database/schema";

export async function POST(request: Request) {
  const signingSecret = process.env.MUX_WEBHOOK_SECRET;

  if (!signingSecret) {
    throw new Error("Mux webhook secret is not set");
  }

  const headersPayload = await headers();
  const muxSignature = headersPayload.get("mux-signature");

  if (!muxSignature) {
    return new Response("No signature found", { status: 401 });
  }

  const body = await request.text();
  const payload = JSON.parse(body);

  mux.webhooks.verifySignature(
    body,
    { "mux-signature": muxSignature },
    signingSecret
  );

  switch (payload.type) {
    case "video.asset.created": {
      const data = payload.data as VideoAssetCreatedWebhookEvent["data"];

      if (!data.upload_id) {
        return new Response("No upload ID found", { status: 400 });
      }

      await db
        .update(videos)
        .set({
          muxAssetId: data.id,
          muxStatus: data.status,
        })
        .where(eq(videos.muxUploadId, data.upload_id));

      break;
    }

    case "video.asset.ready": {
      const data = payload.data as VideoAssetReadyWebhookEvent["data"];

      const playbackId = data.playback_ids?.[0]?.id;

      if (!playbackId) {
        return new Response("Missing playback ID", { status: 400 });
      }

      if (!data.upload_id) {
        return new Response("Missing upload ID", { status: 400 });
      }

      const thumbnailUrl = `https://image.mux.com/${playbackId}/thumbnail.jpg`;
      const previewUrl = `https://image.mux.com/${playbackId}/animated.gif`;
      const duration = Math.round(data.duration ? data.duration * 1000 : 0);

      await db
        .update(videos)
        .set({
          muxStatus: data.status,
          muxAssetId: data.id,
          muxPlaybackId: playbackId,
          thumbnailUrl,
          previewUrl,
          duration,
        })
        .where(eq(videos.muxUploadId, data.upload_id));

      break;
    }

    case "video.asset.errored": {
      const data = payload.data as VideoAssetErroredWebhookEvent["data"];

      if (!data.upload_id) {
        return new Response("No upload ID found", { status: 400 });
      }

      await db
        .update(videos)
        .set({
          muxStatus: data.status,
        })
        .where(eq(videos.muxUploadId, data.upload_id));

      break;
    }

    case "video.asset.deleted": {
      const data = payload.data as VideoAssetDeletedWebhookEvent["data"];

      if (!data.upload_id) {
        return new Response("No upload ID found", { status: 400 });
      }

      await db
        .delete(videos)
        .where(eq(videos.muxUploadId, data.upload_id));

      break;
    }
    case "video.asset.track.ready": {
  const data = payload.data as
    VideoAssetTrackReadyWebhookEvent["data"] & {
      asset_id: string;
    };

  await db
    .update(videos)
    .set({
      muxTrackId: data.id,
      muxTrackStatus: data.status,
    })
    .where(eq(videos.muxAssetId, data.asset_id));

  break;
}
  }

  return new Response("Webhook received");
}
