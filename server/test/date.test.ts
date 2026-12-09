import { describe, expect, it } from "vitest";
import {
  addDays,
  latestAllowedDay,
  parseDateOnly,
  startOfUtcDay,
  toDateOnly,
} from "../src/lib/date";

describe("date helpers", () => {
  it("parses a date-only string as midnight UTC", () => {
    expect(parseDateOnly("2024-06-28").toISOString()).toBe(
      "2024-06-28T00:00:00.000Z",
    );
  });

  it("formats a date back to a date-only string", () => {
    expect(toDateOnly(new Date("2024-06-28T23:59:59.999Z"))).toBe("2024-06-28");
  });

  it("drops the time of day", () => {
    expect(startOfUtcDay(new Date("2024-06-28T15:30:00Z")).toISOString()).toBe(
      "2024-06-28T00:00:00.000Z",
    );
  });

  it("adds whole days across month boundaries", () => {
    expect(toDateOnly(addDays(parseDateOnly("2024-02-28"), 2))).toBe(
      "2024-03-01",
    );
  });

  it("allows up to one day ahead of the current UTC day", () => {
    const now = new Date("2024-06-28T22:00:00Z");

    expect(toDateOnly(latestAllowedDay(now))).toBe("2024-06-29");
  });
});
