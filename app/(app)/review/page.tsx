import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/server-utils";

export default async function ReviewIndexPage() {
  const user = await requireUser();
  const now = new Date();

  const decks = await prisma.deck.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    include: {
      _count: {
        select: {
          cards: true,
        },
      },
      cards: {
        where: {
          dueAt: { lte: now },
        },
        select: {
          id: true,
        },
      },
    },
  });

  const totalDue = decks.reduce((acc, deck) => acc + deck.cards.length, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Review queue</h1>
        <p className="text-muted-foreground">{totalDue} cards due right now.</p>
      </div>

      {decks.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">
            No decks available yet.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {decks.map((deck) => (
            <Card key={deck.id}>
              <CardHeader>
                <CardTitle>{deck.name}</CardTitle>
                <CardDescription>
                  {deck.cards.length} due / {deck._count.cards} total
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 sm:flex-row">
                <Link href={`/review/${deck.id}`} className={buttonVariants({ className: "min-h-11" })}>
                  Start session
                </Link>
                <Link
                  href={`/decks/${deck.id}`}
                  className={buttonVariants({ variant: "outline", className: "min-h-11" })}
                >
                  Open deck
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
