import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import {
  latestAllowedDay,
  parseDateOnly,
  startOfUtcDay,
  toDateOnly,
} from "../lib/date";
import { dateOnly } from "./schemas";

const toggleParams = z.object({ id: z.uuid() });
const toggleBody = z.object({ date: dateOnly.optional() });

export async function toggleHabitRoute(app: FastifyInstance) {
  app.patch("/habits/:id/toggle", async (request, reply) => {
    const { id } = toggleParams.parse(request.params);
    const { date } = toggleBody.parse(request.body ?? {});
    const day = date ? parseDateOnly(date) : startOfUtcDay(new Date());

    const habit = await prisma.habit.findUnique({
      where: { id },
      select: { created_at: true, weekDays: { select: { week_day: true } } },
    });

    if (!habit) {
      return reply.status(404).send({ message: "Habit not found" });
    }

    if (day > latestAllowedDay()) {
      return reply
        .status(422)
        .send({ message: "Cannot complete a habit in the future" });
    }

    const isScheduled =
      day >= habit.created_at &&
      habit.weekDays.some((item) => item.week_day === day.getUTCDay());

    if (!isScheduled) {
      return reply
        .status(422)
        .send({ message: "Habit is not scheduled for this day" });
    }

    const { id: dayId } = await prisma.day.upsert({
      where: { date: day },
      create: { date: day },
      update: {},
    });

    const existing = await prisma.dayHabit.findUnique({
      where: { day_id_habit_id: { day_id: dayId, habit_id: id } },
    });

    if (existing) {
      await prisma.dayHabit.delete({ where: { id: existing.id } });
    } else {
      await prisma.dayHabit.create({ data: { day_id: dayId, habit_id: id } });
    }

    return { date: toDateOnly(day), completed: !existing };
  });
}
