import type { FastifyInstance } from "fastify";
import { prisma } from "../lib/prisma";
import { toDateOnly } from "../lib/date";

export async function summaryRoute(app: FastifyInstance) {
  app.get("/summary", async () => {
    const [days, habits] = await Promise.all([
      prisma.day.findMany({
        select: { date: true, _count: { select: { dayHabits: true } } },
        orderBy: { date: "asc" },
      }),
      prisma.habit.findMany({
        select: {
          created_at: true,
          weekDays: { select: { week_day: true } },
        },
      }),
    ]);

    return days.map((day) => ({
      date: toDateOnly(day.date),
      completed: day._count.dayHabits,
      // Habits that existed and were scheduled for this week day.
      amount: habits.filter(
        (habit) =>
          habit.created_at <= day.date &&
          habit.weekDays.some((item) => item.week_day === day.date.getUTCDay()),
      ).length,
    }));
  });
}
