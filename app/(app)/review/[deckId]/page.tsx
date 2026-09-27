import Link from "next/link";
import { startOfDay } from "date-fns";
import { notFound } from "next/navigation";

import { ReviewSession } from "@/components/review-session";
import { buttonVariants } from "@/components/ui/button";
import { buildReviewQueue } from "@/lib/review-queue";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/server-utils";

type ReviewDeckPageProps = {
  params: Promise<{ deckId: string }>;
};

export default async function ReviewDeckPage({ params }: ReviewDeckPageProps) {
  const user = await requireUser();
  const { deckId } = await params;
  const newCardsLimit = Number(process.env.NEW_CARDS_DAILY_LIMIT ?? 20);
  const now = new Date();
  const today = startOfDay(now);

  const deck = await prisma.deck.findFirst({
    where: { id: deckId, userId: user.id },
    select: { id: true, name: true },
  });

  if (!deck) {
    notFound();
  }

  const [introducedToday, dueCards] = await Promise.all([
    prisma.card.count({
      where: {
        deckId,
        introducedAt: { gte: today },
      },
    }),
    prisma.card.findMany({
      where: { deckId, dueAt: { lte: now } },
      orderBy: [{ dueAt: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        state: true,
        dueAt: true,
        introducedAt: true,
        front: true,
        back: true,
        type: true,
      },
    }),
  ]);

  const { queue: selected, introduceIds } = buildReviewQueue(dueCards, introducedToday, newCardsLimit);

  if (introduceIds.length > 0) {
    await prisma.card.updateMany({
      where: { id: { in: introduceIds }, introducedAt: null },
      data: { introducedAt: now },
    });
  }

  const introducedCount = introducedToday + introduceIds.length;
  const queue = selected.map((card) => ({
    id: card.id,
    front: card.front,
    back: card.back,
    type: card.type,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Review: {deck.name}</h1>
          <p className="text-muted-foreground">
            Up to {newCardsLimit} new cards a day. {introducedCount} introduced today.
          </p>
        </div>
        <Link href="/review" className={buttonVariants({ variant: "outline", className: "min-h-11 shrink-0" })}>
          Back
        </Link>
      </div>

      {queue.length === 0 ? (
        <div className="rounded-lg border p-6 text-sm text-muted-foreground">
          No cards due in this deck right now.
        </div>
      ) : (
        <ReviewSession key={deck.id} deckName={deck.name} cards={queue} />
      )}
    </div>
  );
}
