import { formatISO, startOfDay, subDays } from "date-fns";

const REMEMBERED = new Set(["GOOD", "EASY"]);

export function computeRetention(ratings: string[]): number {
  if (ratings.length === 0) {
    return 0;
  }

  const remembered = ratings.filter((rating) => REMEMBERED.has(rating)).length;
  return Math.round((remembered / ratings.length) * 100);
}

export function computeStreak(days: Date[]): number {
  const uniqueDays = new Set(days.map((value) => formatISO(startOfDay(value), { representation: "date" })));
  let streak = 0;
  let cursor = startOfDay(new Date());

  while (true) {
    const key = formatISO(cursor, { representation: "date" });
    if (!uniqueDays.has(key)) {
      break;
    }
    streak += 1;
    cursor = subDays(cursor, 1);
  }

  return streak;
}
