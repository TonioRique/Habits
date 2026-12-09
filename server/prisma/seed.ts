import { PrismaClient } from "@prisma/client";
import { addDays, parseDateOnly } from "../src/lib/date";

const prisma = new PrismaClient();

const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
const WEEKDAYS = [1, 2, 3, 4, 5];

const habits = [
  { title: "Drink 2L of water", weekDays: EVERY_DAY, startDaysAgo: 30 },
  { title: "Exercise", weekDays: [1, 3, 5], startDaysAgo: 30 },
  { title: "Read for 20 minutes", weekDays: WEEKDAYS, startDaysAgo: 20 },
  { title: "Sleep 8 hours", weekDays: EVERY_DAY, startDaysAgo: 10 },
];

function completedOn(habitIndex: number, daysAgo: number): boolean {
  return (habitIndex * 7 + daysAgo * 3) % 5 !== 0;
}

async function main() {
  await prisma.dayHabit.deleteMany();
  await prisma.habitWeekDays.deleteMany();
  await prisma.day.deleteMany();
  await prisma.habit.deleteMany();

  const today = parseDateOnly(new Date().toLocaleDateString("en-CA"));

  const created = await Promise.all(
    habits.map(async (habit) => {
      const record = await prisma.habit.create({
        data: {
          title: habit.title,
          created_at: addDays(today, -habit.startDaysAgo),
          weekDays: {
            create: habit.weekDays.map((weekDay) => ({ week_day: weekDay })),
          },
        },
      });
      return { ...habit, id: record.id };
    }),
  );

  for (let daysAgo = 30; daysAgo >= 1; daysAgo--) {
    const date = addDays(today, -daysAgo);

    const habitIds = created.flatMap((habit, index) => {
      const isScheduled =
        daysAgo <= habit.startDaysAgo &&
        habit.weekDays.includes(date.getUTCDay());

      return isScheduled && completedOn(index, daysAgo) ? [habit.id] : [];
    });

    if (habitIds.length === 0) continue;

    await prisma.day.create({
      data: {
        date,
        dayHabits: { create: habitIds.map((habit_id) => ({ habit_id })) },
      },
    });
  }

  console.log(`Seeded ${created.length} habits and 30 days of history.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
