
import { CategoriesSection } from "@/modules/search/ui/sections/categories-section";
import { ResultsSection } from "@/modules/search/ui/sections/results-section";

interface SearchViewProps {
  query: string | undefined;
  categoryId: string | undefined;
}

export const SearchView = ({
  query,
  categoryId,
}: SearchViewProps) => {
  return (
    <div className="mx-auto mb-10 flex w-full max-w-[1300px] flex-col gap-y-6 px-4 py-2.5">
      <CategoriesSection categoryId={categoryId} />

      <ResultsSection
        key={`${query ?? ""}-${categoryId ?? ""}`}
        query={query}
        categoryId={categoryId}
      />
    </div>
  );
};
