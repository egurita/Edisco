import Link from "next/link";
import { LayoutDashboard, Sparkles, Timer, BarChart3 } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/server-utils";

type AppSidebarProps = {
  activePath?: string;
};

export async function AppSidebar({ activePath }: AppSidebarProps) {
  const user = await requireUser();
  const decks = await prisma.deck.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    select: { id: true, name: true },
  });

  const links = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/generate", label: "Generate", icon: Sparkles },
    { href: "/review", label: "Review", icon: Timer },
    { href: "/stats", label: "Stats", icon: BarChart3 },
  ];

  return (
    <aside className="w-72 border-r bg-card/40 p-4">
      <div className="mb-4">
        <p className="text-xs text-muted-foreground">Signed in as</p>
        <p className="truncate font-medium">{user.email}</p>
      </div>

      <nav className="space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = activePath?.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm ${
                isActive ? "bg-primary text-primary-foreground" : "hover:bg-muted"
              }`}
            >
              <Icon className="size-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6">
        <p className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">
          Decks
        </p>
        <div className="space-y-1">
          {decks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No decks yet.</p>
          ) : (
            decks.map((deck) => (
              <Link
                key={deck.id}
                href={`/decks/${deck.id}`}
                className="block truncate rounded-md px-3 py-2 text-sm hover:bg-muted"
              >
                {deck.name}
              </Link>
            ))
          )}
        </div>
      </div>
    </aside>
  );
}
