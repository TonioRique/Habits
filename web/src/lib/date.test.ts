import { describe, expect, it } from "vitest";
import { addDays, formatLongDate, fromDateOnly, toDateOnly, today, weekDayOf } from "./date";

describe("date helpers", () => {
  it("uses the local calendar day, not UTC", () => {
    // 23:30 local time must still be the same calendar day.
    expect(toDateOnly(new Date(2024, 5, 24, 23, 30))).toBe("2024-06-24");
    expect(today(new Date(2024, 5, 24, 0, 5))).toBe("2024-06-24");
  });

  it("round-trips a date-only string", () => {
    expect(toDateOnly(fromDateOnly("2024-02-29"))).toBe("2024-02-29");
  });

  it("adds days across month and year boundaries", () => {
    expect(addDays("2024-02-28", 2)).toBe("2024-03-01");
    expect(addDays("2024-12-31", 1)).toBe("2025-01-01");
    expect(addDays("2024-01-01", -1)).toBe("2023-12-31");
  });

  it("returns the week day with Sunday as 0", () => {
    expect(weekDayOf("2024-06-23")).toBe(0);
    expect(weekDayOf("2024-06-24")).toBe(1);
  });

  it("formats a long, human readable date", () => {
    expect(formatLongDate("2024-06-24")).toBe("Monday, June 24, 2024");
  });
});
