"use client";

import Image from "next/image";
import Link from "next/link";
import { SearchInput } from "../search-input";
import { AuthButton } from "@/modules/auth/ui/components/auth-button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Suspense } from "react";

export const HomeNavBar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex h-16 items-center justify-between bg-white px-2 pr-5">
      <div className="flex w-full items-center gap-4">
        <div className="flex shrink-0 items-center">
          <SidebarTrigger />

          <Link prefetch href="/" className="hidden items-center gap-2 p-2 md:flex">
            <Image
              src="/logo.svg"
              alt="SciHub logo"
              width={128}
              height={32}
            />
          </Link>
        </div>
        <div className="mx-auto flex w-full max-w-[700px] flex-1 justify-center">
          <Suspense fallback={null}>
            <SearchInput />
          </Suspense>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <AuthButton />
        </div>
      </div>
    </nav>
  );
};