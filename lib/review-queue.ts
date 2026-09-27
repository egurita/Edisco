import { CardState } from "@prisma/client";

type QueueCard = {
  id: string;
  state: CardState;
  introducedAt: Date | null;
};

export function buildReviewQueue<T extends QueueCard>(
  dueCards: T[],
  introducedTodayCount: number,
  newCardsLimit: number,
): { queue: T[]; introduceIds: string[] } {
  const limit = Number.isFinite(newCardsLimit) ? newCardsLimit : 20;
  const slots = Math.max(0, limit - introducedTodayCount);
  let taken = 0;
  const queue: T[] = [];
  const introduceIds: string[] = [];

  for (const card of dueCards) {
    if (card.state !== CardState.NEW || card.introducedAt) {
      queue.push(card);
      continue;
    }

    if (taken >= slots) {
      continue;
    }

    taken += 1;
    queue.push(card);
    introduceIds.push(card.id);
  }

  return { queue, introduceIds };
}
