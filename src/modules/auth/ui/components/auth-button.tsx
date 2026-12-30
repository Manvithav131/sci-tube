import {
  Show,
  SignInButton,
  UserButton,
} from "@clerk/nextjs";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Clapperboard, UserCircle, UserIcon } from "lucide-react";

export const AuthButton = () => {
  return (
    <Suspense fallback={null}>
      <Show when="signed-out">
        <SignInButton mode="modal">
          <Button
            variant="outline"
            className="rounded-full border-blue-500/20 px-4 py-2 text-sm font-medium text-blue-600 shadow-none hover:text-blue-500"
          >
            <UserCircle className="mr-2 size-4" />
            Sign in
          </Button>
        </SignInButton>
      </Show>

      <Show when="signed-in">
        <UserButton>
          <UserButton.MenuItems>
            <UserButton.Link
              label="My profile"
              labelIcon={<UserIcon className="size-4" />}
              href="/users/current"
            />
            <UserButton.Link
              label="Studio"
              labelIcon={<Clapperboard className="size-4" />}
              href="/studio"
            />
          </UserButton.MenuItems>
        </UserButton>
      </Show>
    </Suspense>
  );
};