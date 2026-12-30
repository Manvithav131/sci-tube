
import { Webhook } from "svix";
import { headers } from "next/headers";
import { WebhookEvent } from "@clerk/nextjs/server";
import { db } from "@/database";
import { users } from "@/database/schema";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  const SIGNING_SECRET = process.env.CLERK_SIGNING_SECRET;

  if (!SIGNING_SECRET) {
    throw new Error("Please add CLERK_SIGNING_SECRET to .env.local");
  }

  const webhook = new Webhook(SIGNING_SECRET);

  const headerPayload = await headers();

  const svixId = headerPayload.get("svix-id");
  const svixTimestamp = headerPayload.get("svix-timestamp");
  const svixSignature = headerPayload.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return new Response("Missing webhook headers", {
      status: 400,
    });
  }

  const payload = await req.json();
  const body = JSON.stringify(payload);

  let event: WebhookEvent;

  try {
    event = webhook.verify(body, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as WebhookEvent;
  } catch (err) {
    console.error("Webhook verification failed:", err);

    return new Response("Invalid signature", {
      status: 400,
    });
  }

  if (event.type === "user.created") {
    const data = event.data;

    const name =
      [data.first_name, data.last_name].filter(Boolean).join(" ") ||
      data.email_addresses?.[0]?.email_address ||
      "Unknown User";

    await db.insert(users).values({
      clerkId: data.id,
      name,
      imageUrl: data.image_url,
    });
  }

  if (event.type === "user.deleted") {
    const data = event.data;

    if (!data.id) {
      return new Response("Missing user ID", {
        status: 400,
      });
    }

    await db.delete(users).where(eq(users.clerkId, data.id));
  }

  if (event.type === "user.updated") {
    const data = event.data;

    const name =
      [data.first_name, data.last_name].filter(Boolean).join(" ") ||
      data.email_addresses?.[0]?.email_address ||
      "Unknown User";

    await db
      .update(users)
      .set({
        name,
        imageUrl: data.image_url,
        updatedAt: new Date(),
      })
      .where(eq(users.clerkId, data.id));
  }

  return new Response("Webhook processed successfully", {
    status: 200,
  });
}

