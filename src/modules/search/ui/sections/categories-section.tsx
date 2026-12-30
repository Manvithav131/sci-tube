"use client";

import { FilterCarousel } from "@/components/filter-carousel";
import { trpc } from "@/trpc/client";
import { useRouter } from "next/navigation";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";

interface CategoriesSectionProps {
  categoryId?: string;
}

const CategoriesSectionContent = ({
  categoryId,
}: CategoriesSectionProps) => {
  const router = useRouter();
  const [data] = trpc.categories.getMany.useSuspenseQuery();

  return (
    <FilterCarousel
      value={categoryId}
      data={data.map((category) => ({
        value: category.id,
        label: category.name,
      }))}
      onSelect={(value) => {
        const url = new URL(window.location.href);

        if (value) {
          url.searchParams.set("categoryId", value);
        } else {
          url.searchParams.delete("categoryId");
        }

        router.push(url.pathname + url.search);
      }}
    />
  );
};

export const CategoriesSection = ({
  categoryId,
}: CategoriesSectionProps) => {
  return (
    <ErrorBoundary fallback={<p>Something went wrong.</p>}>
      <Suspense fallback={<p>Loading categories...</p>}>
        <CategoriesSectionContent categoryId={categoryId} />
      </Suspense>
    </ErrorBoundary>
  );
};