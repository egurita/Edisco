"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, LayoutDashboard, Timer, UserRound } from "lucide-react";

import { LegalLinks } from "@/components/legal-links";

type DeckLink = {
  id: string;
  name: string;
};

type AppSidebarProps = {
  email: string;
  decks: DeckLink[];
  onNavigate?: () => void;
};

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/review", label: "Review", icon: Timer },
  { href: "/stats", label: "Stats", icon: BarChart3 },
  { href: "/account", label: "Account", icon: UserRound },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppSidebar({ email, decks, onNavigate }: AppSidebarProps) {
  const pathname = usePathname();

  return (
    <div>
      <div className="mb-4 pr-8">
        <p className="text-xs text-muted-foreground">Signed in as</p>
        <p className="truncate font-medium">{email}</p>
      </div>

      <nav className="space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const active = isActive(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              className={`flex min-h-11 items-center gap-2 rounded-md px-3 py-2 text-sm md:min-h-0 ${
                active ? "bg-primary text-primary-foreground" : "hover:bg-muted"
              }`}
            >
              <Icon className="size-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6">
        <p className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">Decks</p>
        <div className="space-y-1">
          {decks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No decks yet.</p>
          ) : (
            decks.map((deck) => {
              const href = `/decks/${deck.id}`;
              const active = isActive(pathname, href);
              return (
                <Link
                  key={deck.id}
                  href={href}
                  onClick={onNavigate}
                  className={`block min-h-11 truncate rounded-md px-3 py-2 text-sm md:min-h-0 ${
                    active ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                  }`}
                >
                  {deck.name}
                </Link>
              );
            })
          )}
        </div>
      </div>

      <LegalLinks className="mt-6" onNavigate={onNavigate} />
    </div>
  );
}
