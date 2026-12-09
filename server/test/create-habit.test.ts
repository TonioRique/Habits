import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildApp } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { MONDAY } from "./helpers";

describe("POST /habits", () => {
  const app = buildApp();

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2024-06-26T15:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("creates a habit with its week days", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/habits",
      payload: { title: "  Drink 2L of water ", weekDays: [1, 3, 5] },
    });

    expect(response.statusCode).toBe(201);

    const habit = await prisma.habit.findUniqueOrThrow({
      where: { id: response.json().id },
      include: { weekDays: { orderBy: { week_day: "asc" } } },
    });

    expect(habit.title).toBe("Drink 2L of water");
    expect(habit.weekDays.map((item) => item.week_day)).toEqual([1, 3, 5]);
  });

  it("starts the habit today (UTC) by default", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/habits",
      payload: { title: "Read", weekDays: [0] },
    });

    const habit = await prisma.habit.findUniqueOrThrow({
      where: { id: response.json().id },
    });

    expect(habit.created_at.toISOString()).toBe("2024-06-26T00:00:00.000Z");
  });

  it("accepts an explicit start date", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/habits",
      payload: { title: "Read", weekDays: [0], startDate: MONDAY },
    });

    const habit = await prisma.habit.findUniqueOrThrow({
      where: { id: response.json().id },
    });

    expect(habit.created_at.toISOString()).toBe("2024-06-24T00:00:00.000Z");
  });

  it.each([
    ["an empty title", { title: "   ", weekDays: [1] }],
    ["no week days", { title: "Read", weekDays: [] }],
    ["a week day out of range", { title: "Read", weekDays: [7] }],
    ["repeated week days", { title: "Read", weekDays: [1, 1] }],
    ["an invalid start date", { title: "Read", weekDays: [1], startDate: "2024-02-30" }],
  ])("rejects %s with 400", async (_case, payload) => {
    const response = await app.inject({
      method: "POST",
      url: "/habits",
      payload,
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().message).toBe("Validation error");
    expect(await prisma.habit.count()).toBe(0);
  });
});
