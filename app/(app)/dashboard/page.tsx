import Link from "next/link";
import { startOfDay, subDays } from "date-fns";

import { CreateDeckForm, DeleteDeckButton, RenameDeckForm } from "@/components/deck-forms";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/server-utils";
import { computeRetention, computeStreak } from "@/lib/stats";

export default async function DashboardPage() {
  const user = await requireUser();
  const now = new Date();
  const today = startOfDay(now);
  const sevenDaysAgo = subDays(today, 6);
  const thirtyDaysAgo = subDays(today, 29);
  const streakStart = subDays(today, 364);

  const [decks, dueToday, activity] = await Promise.all([
    prisma.deck.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      include: {
        _count: { select: { cards: true } },
      },
    }),
    prisma.card.count({
      where: {
        deck: { userId: user.id },
        dueAt: { lte: now },
      },
    }),
    prisma.reviewLog.findMany({
      where: {
        card: { deck: { userId: user.id } },
        reviewedAt: { gte: streakStart },
      },
      select: { reviewedAt: true, rating: true },
    }),
  ]);

  const reviewed7d = activity.filter((entry) => entry.reviewedAt >= sevenDaysAgo).length;
  const reviewed30d = activity.filter((entry) => entry.reviewedAt >= thirtyDaysAgo).length;
  const retentionPercent = computeRetention(
    activity.filter((entry) => entry.reviewedAt >= thirtyDaysAgo).map((entry) => entry.rating),
  );
  const streak = computeStreak(activity.map((entry) => entry.reviewedAt));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, {user.name ?? user.email}.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5">
        <MetricCard label="Due today" value={String(dueToday)} />
        <MetricCard label="Current streak" value={`${streak} day${streak === 1 ? "" : "s"}`} />
        <MetricCard label="Cards reviewed (7d)" value={String(reviewed7d)} />
        <MetricCard label="Cards reviewed (30d)" value={String(reviewed30d)} />
        <MetricCard label="Retention (30d)" value={`${retentionPercent}%`} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create deck</CardTitle>
          <CardDescription>Add a new deck to start learning.</CardDescription>
        </CardHeader>
        <CardContent>
          <CreateDeckForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your decks</CardTitle>
          <CardDescription>Manage deck names and jump into review.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {decks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No decks yet. Create your first deck above.</p>
          ) : (
            decks.map((deck) => (
              <div key={deck.id} className="space-y-3 rounded-lg border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-medium">{deck.name}</h2>
                    <p className="text-sm text-muted-foreground">
                      {deck._count.cards} cards
                    </p>
                  </div>
                  <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                    <Link
                      href={`/decks/${deck.id}`}
                      className={buttonVariants({ variant: "outline", className: "min-h-11" })}
                    >
                      Open deck
                    </Link>
                    <Link
                      href={`/review/${deck.id}`}
                      className={buttonVariants({ className: "min-h-11" })}
                    >
                      Review
                    </Link>
                  </div>
                </div>
                <RenameDeckForm
                  deckId={deck.id}
                  name={deck.name}
                  description={deck.description ?? ""}
                />
                <DeleteDeckButton deckId={deck.id} deckName={deck.name} />
              </div>
            ))
          )}
          <Separator />
          <div className="flex flex-wrap gap-2">
            <Link href="/review" className={cn(buttonVariants({ variant: "outline", className: "min-h-11" }))}>
              Review queue
            </Link>
            <Link href="/stats" className={cn(buttonVariants({ variant: "outline", className: "min-h-11" }))}>
              Detailed stats
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-3xl">{value}</CardTitle>
      </CardHeader>
    </Card>
  );
}
