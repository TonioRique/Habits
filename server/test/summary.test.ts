import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildApp } from "../src/app";
import { createHabit, MONDAY, toggleHabit, TUESDAY, WEDNESDAY } from "./helpers";

describe("GET /summary", () => {
  const app = buildApp();

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2024-06-26T15:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns an empty list when nothing was completed", async () => {
    const response = await app.inject({ method: "GET", url: "/summary" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual([]);
  });

  it("counts completed and possible habits per day, sorted by date", async () => {
    const gym = await createHabit(app, {
      title: "Gym",
      weekDays: [1, 3],
      startDate: MONDAY,
    });
    const read = await createHabit(app, {
      title: "Read",
      weekDays: [1, 2, 3],
      startDate: MONDAY,
    });
    await createHabit(app, { title: "Swim", weekDays: [1, 3], startDate: TUESDAY });

    await toggleHabit(app, gym, WEDNESDAY);
    await toggleHabit(app, gym, MONDAY);
    await toggleHabit(app, read, MONDAY);
    await toggleHabit(app, read, TUESDAY);

    const response = await app.inject({ method: "GET", url: "/summary" });

    expect(response.json()).toEqual([
      { date: MONDAY, completed: 2, amount: 2 },
      { date: TUESDAY, completed: 1, amount: 1 },
      { date: WEDNESDAY, completed: 1, amount: 3 },
    ]);
  });

  it("keeps a day with zero completed habits after unmarking", async () => {
    const gym = await createHabit(app, {
      title: "Gym",
      weekDays: [1],
      startDate: MONDAY,
    });

    await toggleHabit(app, gym, MONDAY);
    await toggleHabit(app, gym, MONDAY);

    const response = await app.inject({ method: "GET", url: "/summary" });

    expect(response.json()).toEqual([{ date: MONDAY, completed: 0, amount: 1 }]);
  });
});
