import { CardState } from "@prisma/client";

type QueueCard = {
  id: string;
  state: CardState;
  dueAt: Date | null;
  front: string;
  back: string;
  type: "BASIC" | "CLOZE";
};

export function buildReviewQueue(cards: QueueCard[], newCardsLimit = 20): QueueCard[] {
  let includedNew = 0;

  return cards.filter((card) => {
    if (card.state !== CardState.NEW) {
      return true;
    }

    if (includedNew >= newCardsLimit) {
      return false;
    }

    includedNew += 1;
    return true;
  });
}
