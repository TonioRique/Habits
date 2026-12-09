// The API speaks in calendar days ("YYYY-MM-DD"). In the browser we build
// those from the user's local calendar, so "today" is the user's today.

export type DateOnly = string;

export function toDateOnly(date: Date): DateOnly {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Parses "YYYY-MM-DD" as a local date at midnight. */
export function fromDateOnly(value: DateOnly): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year ?? 0, (month ?? 1) - 1, day ?? 1);
}

export function today(now: Date = new Date()): DateOnly {
  return toDateOnly(now);
}

export function addDays(value: DateOnly, amount: number): DateOnly {
  const date = fromDateOnly(value);
  date.setDate(date.getDate() + amount);
  return toDateOnly(date);
}

export function weekDayOf(value: DateOnly): number {
  return fromDateOnly(value).getDay();
}

const longDate = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

export function formatLongDate(value: DateOnly): string {
  return longDate.format(fromDateOnly(value));
}
