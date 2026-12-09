// Dates without a time of day ("2024-06-28") are stored as midnight UTC.
// Keeping every day on the same UTC instant makes them safe to compare,
// regardless of the time zone the server or the client runs in.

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

/**
 * The latest day a client may refer to as "today". Clients ahead of UTC
 * (up to UTC+14) can already be on the next calendar day.
 */
export function latestAllowedDay(now: Date = new Date()): Date {
  return addDays(startOfUtcDay(now), 1);
}
