import { CardState, ReviewRating } from "@prisma/client";

export type SrsCardInput = {
  state: CardState;
  dueAt: Date | null;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
  lastReviewedAt: Date | null;
};

export type SrsCardUpdate = {
  state: CardState;
  dueAt: Date;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
  lastReviewedAt: Date;
};

const HARD_FACTOR = 1.2;
const EASY_BONUS = 1.3;
const MIN_EASE_FACTOR = 1.3;

export function schedule(card: SrsCardInput, rating: ReviewRating): SrsCardUpdate {
  const reviewedAt = new Date();
  const currentEase = Number.isFinite(card.easeFactor) ? card.easeFactor : 2.5;

  if (rating === ReviewRating.AGAIN) {
    return {
      state: CardState.RELEARNING,
      dueAt: addDays(reviewedAt, 1),
      intervalDays: 1,
      easeFactor: Math.max(MIN_EASE_FACTOR, currentEase - 0.2),
      repetitions: 0,
      lapses: card.lapses + 1,
      lastReviewedAt: reviewedAt,
    };
  }

  const baseInterval =
    card.repetitions <= 0
      ? 1
      : card.repetitions === 1
        ? 6
        : Math.max(1, Math.round(card.intervalDays * currentEase));

  let interval = baseInterval;
  let easeFactor = currentEase;

  if (rating === ReviewRating.HARD) {
    interval = Math.max(1, Math.round(baseInterval * HARD_FACTOR));
    easeFactor = Math.max(MIN_EASE_FACTOR, currentEase - 0.15);
  } else if (rating === ReviewRating.GOOD) {
    easeFactor = Math.max(MIN_EASE_FACTOR, currentEase);
  } else if (rating === ReviewRating.EASY) {
    interval = Math.max(1, Math.round(baseInterval * EASY_BONUS));
    easeFactor = currentEase + 0.15;
  }

  return {
    state: CardState.REVIEW,
    dueAt: addDays(reviewedAt, interval),
    intervalDays: interval,
    easeFactor,
    repetitions: card.repetitions + 1,
    lapses: card.lapses,
    lastReviewedAt: reviewedAt,
  };
}

function addDays(value: Date, days: number): Date {
  const result = new Date(value);
  result.setDate(result.getDate() + days);
  return result;
}
