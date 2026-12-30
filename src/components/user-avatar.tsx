"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const avatarVariants = cva("", {
  variants: {
    size: {
      default: "h-9 w-9",
      xs: "h-4 w-4",
      sm: "h-6 w-6",
      lg: "h-10 w-10",
      xl: "h-40 w-40",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

interface UserAvatarProps extends VariantProps<typeof avatarVariants> {
  imageUrl?: string | null;
  name: string;
  lastName?: string;
  onClick?: () => void;
  className?: string;
}

export const UserAvatar = ({
  imageUrl,
  name,
  lastName,
  size,
  onClick,
  className,
}: UserAvatarProps) => {
  const initials = `${name.charAt(0)}${lastName?.charAt(0) ?? ""}`;

  return (
    <Avatar
      className={cn(avatarVariants({ size }), className, onClick && "cursor-pointer")}
      onClick={onClick}
    >
      <AvatarImage src={imageUrl ?? ""} alt={name} />
      <AvatarFallback>{initials}</AvatarFallback>
    </Avatar>
  );
};