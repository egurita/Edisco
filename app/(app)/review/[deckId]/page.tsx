import Link from "next/link";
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

  const deck = await prisma.deck.findFirst({
    where: { id: deckId, userId: user.id },
    include: {
      cards: {
        where: { dueAt: { lte: now } },
        orderBy: [{ dueAt: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          state: true,
          dueAt: true,
          front: true,
          back: true,
          type: true,
        },
      },
    },
  });

  if (!deck) {
    notFound();
  }

  const queue = buildReviewQueue(deck.cards, newCardsLimit).map((card) => ({
    id: card.id,
    front: card.front,
    back: card.back,
    type: card.type,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Review: {deck.name}</h1>
          <p className="text-muted-foreground">
            NEW cards limited to {newCardsLimit} per session.
          </p>
        </div>
        <Link href="/review" className={buttonVariants({ variant: "outline" })}>
          Back to review queues
        </Link>
      </div>

      {queue.length === 0 ? (
        <div className="rounded-lg border p-6 text-sm text-muted-foreground">
          No cards due in this deck right now.
        </div>
      ) : (
        <ReviewSession deckName={deck.name} cards={queue} />
      )}
    </div>
  );
}
