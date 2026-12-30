
"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export const SearchInput = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const query = searchParams.get("query") || "";
  const categoryId = searchParams.get("categoryId") || "";

  const [value, setValue] = useState(query);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();

  const newQuery = value.trim();
  const params = new URLSearchParams();

  if (newQuery) {
    params.set("query", newQuery);
  }

  if (categoryId) {
    params.set("categoryId", categoryId);
  }

  setValue(newQuery);

  const queryString = params.toString();
  router.push(`/search${queryString ? `?${queryString}` : ""}`);
};

  return (
    <form
      onSubmit={handleSearch}
      className="flex w-full max-w-[600px]"
    >
      <div className="relative w-full">
        <input
          type="text"
          placeholder="Search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="w-full rounded-l-full border py-2 pl-4 pr-12 outline-none focus:border-blue-500"
        />
      </div>

      <button
        type="submit"
        disabled={!value.trim()}
        className="rounded-r-full border border-l-0 bg-gray-100 px-5 py-2.5 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Search
      </button>
    </form>
  );
};
