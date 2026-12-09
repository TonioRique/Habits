import { describe, expect, it } from "vitest";
import { buildApp } from "../src/app";
import { createHabit, MONDAY, toggleHabit, TUESDAY } from "./helpers";

describe("GET /day", () => {
  const app = buildApp();

  async function getDay(date: string) {
    const response = await app.inject({ method: "GET", url: `/day?date=${date}` });
    return { statusCode: response.statusCode, body: response.json() };
  }

  it("lists only habits scheduled for that week day", async () => {
    await createHabit(app, { title: "Gym", weekDays: [1], startDate: MONDAY });
    await createHabit(app, { title: "Swim", weekDays: [2], startDate: MONDAY });

    const { statusCode, body } = await getDay(MONDAY);

    expect(statusCode).toBe(200);
    expect(body.possibleHabits.map((habit: { title: string }) => habit.title)).toEqual([
      "Gym",
    ]);
  });

  it("does not list habits that start after the day", async () => {
    await createHabit(app, { title: "Gym", weekDays: [1], startDate: TUESDAY });

    const { body } = await getDay(MONDAY);

    expect(body.possibleHabits).toEqual([]);
  });

  it("lists the habits completed on that day", async () => {
    const gym = await createHabit(app, {
      title: "Gym",
      weekDays: [1],
      startDate: MONDAY,
    });
    await createHabit(app, { title: "Read", weekDays: [1], startDate: MONDAY });
    await toggleHabit(app, gym, MONDAY);

    const { body } = await getDay(MONDAY);

    expect(body.possibleHabits).toHaveLength(2);
    expect(body.completedHabits).toEqual([gym]);
  });

  it("returns an empty list of completed habits for an untouched day", async () => {
    const { body } = await getDay(MONDAY);

    expect(body).toEqual({ possibleHabits: [], completedHabits: [] });
  });

  it.each(["", "date=tomorrow", "date=2024-13-01"])(
    "rejects the query '%s' with 400",
    async (query) => {
      const response = await app.inject({ method: "GET", url: `/day?${query}` });

      expect(response.statusCode).toBe(400);
    },
  );
});
