import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildApp } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { createHabit, MONDAY, toggleHabit, TUESDAY, WEDNESDAY } from "./helpers";

describe("PATCH /habits/:id/toggle", () => {
  const app = buildApp();

  beforeEach(() => {
    // "Now" is Wednesday afternoon, UTC.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2024-06-26T15:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("marks a habit as completed and then unmarks it", async () => {
    const id = await createHabit(app, { title: "Gym", weekDays: [1], startDate: MONDAY });

    const first = await toggleHabit(app, id, MONDAY);
    expect(first.statusCode).toBe(200);
    expect(first.json()).toEqual({ date: MONDAY, completed: true });
    expect(await prisma.dayHabit.count()).toBe(1);

    const second = await toggleHabit(app, id, MONDAY);
    expect(second.json()).toEqual({ date: MONDAY, completed: false });
    expect(await prisma.dayHabit.count()).toBe(0);
  });

  it("uses today (UTC) when no date is sent", async () => {
    const id = await createHabit(app, { title: "Gym", weekDays: [3], startDate: MONDAY });

    const response = await toggleHabit(app, id);

    expect(response.json()).toEqual({ date: WEDNESDAY, completed: true });
  });

  it("returns 404 for an unknown habit", async () => {
    const response = await toggleHabit(
      app,
      "00000000-0000-4000-8000-000000000000",
      MONDAY,
    );

    expect(response.statusCode).toBe(404);
  });

  it("returns 400 for an id that is not a UUID", async () => {
    const response = await toggleHabit(app, "not-a-uuid", MONDAY);

    expect(response.statusCode).toBe(400);
  });

  it("rejects a day the habit is not scheduled for", async () => {
    const id = await createHabit(app, { title: "Gym", weekDays: [1], startDate: MONDAY });

    const response = await toggleHabit(app, id, TUESDAY);

    expect(response.statusCode).toBe(422);
    expect(await prisma.dayHabit.count()).toBe(0);
  });

  it("rejects a day before the habit started", async () => {
    const id = await createHabit(app, { title: "Gym", weekDays: [1], startDate: TUESDAY });

    const response = await toggleHabit(app, id, MONDAY);

    expect(response.statusCode).toBe(422);
  });

  it("allows tomorrow for clients ahead of UTC, but not later days", async () => {
    const id = await createHabit(app, {
      title: "Gym",
      weekDays: [4, 5],
      startDate: MONDAY,
    });

    expect((await toggleHabit(app, id, "2024-06-27")).statusCode).toBe(200);
    expect((await toggleHabit(app, id, "2024-06-28")).statusCode).toBe(422);
  });
});
