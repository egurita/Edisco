import Link from "next/link";
import { startOfDay, subDays } from "date-fns";
import { Plus } from "lucide-react";

import { createDeckAction, deleteDeckAction, renameDeckAction } from "@/app/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/server-utils";
import { computeStreak } from "@/lib/stats";

export default async function DashboardPage() {
  const user = await requireUser();
  const now = new Date();
  const today = startOfDay(now);
  const sevenDaysAgo = subDays(today, 6);
  const thirtyDaysAgo = subDays(today, 29);

  const [decks, dueToday, reviewed7d, reviewed30d, retention, reviewDays] = await Promise.all([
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
    prisma.reviewLog.count({
      where: {
        card: { deck: { userId: user.id } },
        reviewedAt: { gte: sevenDaysAgo },
      },
    }),
    prisma.reviewLog.count({
      where: {
        card: { deck: { userId: user.id } },
        reviewedAt: { gte: thirtyDaysAgo },
      },
    }),
    prisma.reviewLog.aggregate({
      where: {
        card: { deck: { userId: user.id } },
      },
      _avg: { newIntervalDays: true, prevIntervalDays: true },
    }),
    prisma.reviewLog.findMany({
      where: {
        card: { deck: { userId: user.id } },
      },
      select: { reviewedAt: true },
      orderBy: { reviewedAt: "desc" },
      take: 120,
    }),
  ]);

  const retentionPercent =
    retention._avg.newIntervalDays && retention._avg.prevIntervalDays
      ? Math.min(
          100,
          Math.round(
            (retention._avg.newIntervalDays /
              Math.max(retention._avg.prevIntervalDays, 1)) *
              100,
          ),
        )
      : 0;

  const streak = computeStreak(reviewDays.map((entry) => entry.reviewedAt));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, {user.name ?? user.email}.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Due today" value={String(dueToday)} />
        <MetricCard label="Current streak" value={`${streak} day${streak === 1 ? "" : "s"}`} />
        <MetricCard label="Cards reviewed (7d)" value={String(reviewed7d)} />
        <MetricCard label="Cards reviewed (30d)" value={String(reviewed30d)} />
        <MetricCard label="Retention %" value={`${retentionPercent}%`} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create deck</CardTitle>
          <CardDescription>Add a new deck to start learning.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createDeckAction} className="grid gap-3 md:grid-cols-[1fr_2fr_auto]">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" required maxLength={120} />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Input id="description" name="description" maxLength={500} />
            </div>
            <Button className="mt-6" type="submit">
              <Plus className="size-4" />
              Add deck
            </Button>
          </form>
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
                  <div className="flex gap-2">
                    <Link
                      href={`/decks/${deck.id}`}
                      className={buttonVariants({ size: "sm", variant: "outline" })}
                    >
                      Open deck
                    </Link>
                    <Link
                      href={`/review/${deck.id}`}
                      className={buttonVariants({ size: "sm" })}
                    >
                      Review
                    </Link>
                  </div>
                </div>
                <form action={renameDeckAction} className="grid gap-2 md:grid-cols-[1fr_2fr_auto]">
                  <input type="hidden" name="deckId" value={deck.id} />
                  <Input name="name" defaultValue={deck.name} required />
                  <Input name="description" defaultValue={deck.description ?? ""} />
                  <Button type="submit" variant="outline">
                    Save
                  </Button>
                </form>
                <form action={deleteDeckAction}>
                  <input type="hidden" name="deckId" value={deck.id} />
                  <Button type="submit" variant="destructive">
                    Delete deck
                  </Button>
                </form>
              </div>
            ))
          )}
          <Separator />
          <div className="flex flex-wrap gap-2">
            <Link href="/review" className={cn(buttonVariants({ variant: "outline" }))}>
              Global review queue
            </Link>
            <Link href="/generate" className={cn(buttonVariants({ variant: "outline" }))}>
              Generate cards with AI
            </Link>
            <Link href="/stats" className={cn(buttonVariants({ variant: "outline" }))}>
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
