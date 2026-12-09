const DAY_IN_MS = 24 * 60 * 60 * 1000;

export function parseDateOnly(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

export function toDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function startOfUtcDay(date: Date): Date {
  return parseDateOnly(toDateOnly(date));
}

export function addDays(date: Date, amount: number): Date {
  return new Date(date.getTime() + amount * DAY_IN_MS);
}

export function latestAllowedDay(now: Date = new Date()): Date {
  return addDays(startOfUtcDay(now), 1);
}
