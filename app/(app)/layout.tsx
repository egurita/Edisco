import { AppShell } from "@/components/app-shell";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/server-utils";

export default async function AuthenticatedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireUser();
  const [decks, account] = await Promise.all([
    prisma.deck.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      select: { id: true, name: true },
    }),
    prisma.user.findUnique({ where: { id: user.id }, select: { isDemo: true } }),
  ]);

  return (
    <AppShell email={user.email ?? ""} decks={decks} isDemo={account?.isDemo ?? false}>
      {children}
    </AppShell>
  );
}
