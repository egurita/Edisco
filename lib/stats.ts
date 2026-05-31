import { formatISO, startOfDay, subDays } from "date-fns";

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
