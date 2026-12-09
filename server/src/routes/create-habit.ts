import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { parseDateOnly, startOfUtcDay } from "../lib/date";
import { dateOnly } from "./schemas";

const createHabitBody = z.object({
  title: z.string().trim().min(1).max(100),
  weekDays: z
    .array(z.number().int().min(0).max(6))
    .min(1)
    .max(7)
    .refine((days) => new Set(days).size === days.length, {
      message: "Week days must be unique",
    }),
  // The first day the habit counts. Defaults to today (UTC).
  startDate: dateOnly.optional(),
});

export async function createHabitRoute(app: FastifyInstance) {
  app.post("/habits", async (request, reply) => {
    const { title, weekDays, startDate } = createHabitBody.parse(request.body);

    const habit = await prisma.habit.create({
      data: {
        title,
        created_at: startDate
          ? parseDateOnly(startDate)
          : startOfUtcDay(new Date()),
        weekDays: {
          create: weekDays.map((weekDay) => ({ week_day: weekDay })),
        },
      },
    });

    return reply.status(201).send({ id: habit.id });
  });
}
