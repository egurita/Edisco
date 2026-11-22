"use client";

import { Menu } from "lucide-react";
import { signOut } from "next-auth/react";
import { useState } from "react";

import { AppSidebar } from "@/components/app-sidebar";
import { SignOutButton } from "@/components/signout-button";
import { DEMO_TTL_HOURS } from "@/lib/site";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

type DeckLink = {
  id: string;
  name: string;
};

type AppShellProps = {
  email: string;
  decks: DeckLink[];
  isDemo?: boolean;
  children: React.ReactNode;
};

export function AppShell({ email, decks, isDemo = false, children }: AppShellProps) {
  const [open, setOpen] = useState(false);
  const displayEmail = isDemo ? "Demo account" : email;

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-72 shrink-0 border-r bg-card/40 md:block">
        <div className="sticky top-0 h-dvh overflow-y-auto p-4">
          <AppSidebar email={displayEmail} decks={decks} />
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2 border-b p-3 sm:p-4">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  className="size-11 md:hidden"
                  aria-label="Open menu"
                />
              }
            >
              <Menu />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 max-w-[85vw] overflow-y-auto p-4">
              <AppSidebar email={displayEmail} decks={decks} onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <SignOutButton />
          </div>
        </header>
        {isDemo ? (
          <div className="border-b bg-muted/60 px-4 py-2 text-sm sm:px-6">
            You are using a demo account. It is deleted after {DEMO_TTL_HOURS} hours.{" "}
            <button
              type="button"
              className="font-medium underline"
              onClick={() => void signOut({ callbackUrl: "/register" })}
            >
              Create a free account
            </button>{" "}
            to keep your own decks.
          </div>
        ) : null}
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
