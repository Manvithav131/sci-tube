"use client";

import Image from "next/image";
import Link from "next/link";
import { AuthButton } from "@/modules/auth/ui/components/auth-button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { StudioUploadModal } from "../studio-upload-modal";

export const StudioNavBar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex h-16 items-center justify-between border-b bg-white px-2 pr-5 shadow-sm">
      <div className="flex w-full items-center gap-4">
        <div className="flex shrink-0 items-center">
          <SidebarTrigger />

          <Link prefetch href="/studio" className="hidden items-center gap-2 p-2 md:flex">
            <Image
              src="/logo.svg"
              alt="SciHub logo"
              width={128}
              height={32}
            />
          </Link>
        </div>

        <div className="flex-1" />

        <div className="flex shrink-0 items-center gap-4">
          <StudioUploadModal />
          <AuthButton />
        </div>
      </div>
    </nav>
  );
};