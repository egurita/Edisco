import { format, startOfDay, subDays } from "date-fns";

import { ReviewChart } from "@/components/review-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/server-utils";
import { computeStreak } from "@/lib/stats";

export default async function StatsPage() {
  const user = await requireUser();
  const now = new Date();
  const start30 = subDays(startOfDay(now), 29);
  const start7 = subDays(startOfDay(now), 6);

  const [reviewLogs, deckStats, dueToday] = await Promise.all([
    prisma.reviewLog.findMany({
      where: {
        card: { deck: { userId: user.id } },
        reviewedAt: { gte: start30 },
      },
      select: {
        reviewedAt: true,
        rating: true,
      },
      orderBy: { reviewedAt: "asc" },
    }),
    prisma.deck.findMany({
      where: { userId: user.id },
      select: {
        id: true,
        name: true,
        _count: { select: { cards: true } },
        cards: {
          select: {
            state: true,
            dueAt: true,
            reviewLogs: {
              where: { reviewedAt: { gte: start7 } },
              select: { id: true },
            },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.card.count({
      where: {
        deck: { userId: user.id },
        dueAt: { lte: now },
      },
    }),
  ]);

  const byDay = new Map<string, number>();
  for (let offset = 29; offset >= 0; offset -= 1) {
    const key = format(subDays(startOfDay(now), offset), "MM-dd");
    byDay.set(key, 0);
  }
  for (const log of reviewLogs) {
    const key = format(log.reviewedAt, "MM-dd");
    byDay.set(key, (byDay.get(key) ?? 0) + 1);
  }

  const chartData = Array.from(byDay.entries()).map(([day, count]) => ({ day, count }));
  const streak = computeStreak(reviewLogs.map((log) => log.reviewedAt));
  const hardAndAgain = reviewLogs.filter(
    (log) => log.rating === "AGAIN" || log.rating === "HARD",
  ).length;
  const retention =
    reviewLogs.length > 0
      ? Math.round(((reviewLogs.length - hardAndAgain) / reviewLogs.length) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Stats</h1>
        <p className="text-muted-foreground">Track workload, streaks, and retention trends.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Due today" value={String(dueToday)} />
        <StatCard label="Current streak" value={`${streak} day${streak === 1 ? "" : "s"}`} />
        <StatCard label="Retention %" value={`${retention}%`} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Cards reviewed (30 days)</CardTitle>
        </CardHeader>
        <CardContent>
          <ReviewChart data={chartData} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Per-deck stats</CardTitle>
          <CardDescription>Quick workload and activity view by deck.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {deckStats.length === 0 ? (
            <p className="text-sm text-muted-foreground">No decks yet.</p>
          ) : (
            deckStats.map((deck) => {
              const due = deck.cards.filter((card) => card.dueAt && card.dueAt <= now).length;
              const newCount = deck.cards.filter((card) => card.state === "NEW").length;
              const reviewed7d = deck.cards.reduce(
                (acc, card) => acc + card.reviewLogs.length,
                0,
              );

              return (
                <div key={deck.id} className="rounded-lg border p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="font-medium">{deck.name}</h3>
                    <Badge>{deck._count.cards} cards</Badge>
                  </div>
                  <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                    <span>Due: {due}</span>
                    <span>NEW: {newCount}</span>
                    <span>Reviewed 7d: {reviewed7d}</span>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-3xl">{value}</CardTitle>
      </CardHeader>
    </Card>
  );
}
