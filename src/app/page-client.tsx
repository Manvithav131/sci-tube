"use client";

import { trpc } from "@/trpc/client";

export const PageClient = () => {
  const [data] = trpc.categories.getMany.useSuspenseQuery();

  return <pre>{JSON.stringify(data, null, 2)}</pre>;
};