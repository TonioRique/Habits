import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { parseDateOnly } from "../lib/date";
import { dateOnly } from "./schemas";

const dayQuery = z.object({ date: dateOnly });

export async function dayRoute(app: FastifyInstance) {
  app.get("/day", async (request) => {
    const { date } = dayQuery.parse(request.query);
    const day = parseDateOnly(date);

    const possibleHabits = await prisma.habit.findMany({
      where: {
        created_at: { lte: day },
        weekDays: { some: { week_day: day.getUTCDay() } },
      },
      select: { id: true, title: true, created_at: true },
      orderBy: { created_at: "asc" },
    });

    const completed = await prisma.day.findUnique({
      where: { date: day },
      select: { dayHabits: { select: { habit_id: true } } },
    });

    return {
      possibleHabits,
      completedHabits: completed?.dayHabits.map((item) => item.habit_id) ?? [],
    };
  });
}
