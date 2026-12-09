import { useDay, useToggleHabit } from "../../hooks/queries";
import type { DateOnly } from "../../lib/date";
import { ProgressBar } from "./ProgressBar";

type DayHabitsListProps = {
  date: DateOnly;
};

export function DayHabitsList({ date }: DayHabitsListProps) {
  const day = useDay(date);
  const toggle = useToggleHabit();

  if (day.isPending) {
    return <p className="text-sm text-zinc-400">Loading habits…</p>;
  }

  if (day.isError) {
    return (
      <p role="alert" className="text-sm text-red-400">
        Could not load the habits for this day.
      </p>
    );
  }

  const { possibleHabits, completedHabits } = day.data;

  if (possibleHabits.length === 0) {
    return (
      <p className="text-sm text-zinc-400">No habits were scheduled for this day.</p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ProgressBar
        label="Day progress"
        completed={completedHabits.length}
        amount={possibleHabits.length}
      />

      <ul className="flex flex-col gap-3">
        {possibleHabits.map((habit) => {
          const checked = completedHabits.includes(habit.id);
          const inputId = `habit-${date}-${habit.id}`;

          return (
            <li key={habit.id}>
              <label
                htmlFor={inputId}
                className="group flex cursor-pointer items-center gap-3"
              >
                <input
                  id={inputId}
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle.mutate({ habitId: habit.id, date })}
                  className="size-5 shrink-0 cursor-pointer accent-green-500"
                />
                <span
                  className={`text-lg font-semibold leading-tight ${
                    checked ? "text-zinc-400 line-through" : "text-white"
                  }`}
                >
                  {habit.title}
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      {toggle.isError && (
        <p role="alert" className="text-sm text-red-400">
          Could not save your change: {toggle.error.message}
        </p>
      )}
    </div>
  );
}
