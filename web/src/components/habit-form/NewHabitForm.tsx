import { type FormEvent, useId, useState } from "react";
import { useCreateHabit } from "../../hooks/queries";
import { today } from "../../lib/date";

const WEEK_DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

type Errors = { title?: string; weekDays?: string };

type NewHabitFormProps = {
  onCreated: () => void;
};

export function NewHabitForm({ onCreated }: NewHabitFormProps) {
  const [title, setTitle] = useState("");
  const [weekDays, setWeekDays] = useState<number[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const createHabit = useCreateHabit();
  const id = useId();

  function toggleWeekDay(weekDay: number) {
    setWeekDays((current) =>
      current.includes(weekDay)
        ? current.filter((day) => day !== weekDay)
        : [...current, weekDay].sort((a, b) => a - b),
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: Errors = {};
    if (!title.trim()) nextErrors.title = "Enter a habit.";
    if (weekDays.length === 0) nextErrors.weekDays = "Choose at least one day.";
    setErrors(nextErrors);
    if (nextErrors.title || nextErrors.weekDays) return;

    createHabit.mutate(
      // The habit starts on the user's local today, not the server's.
      { title: title.trim(), weekDays, startDate: today() },
      { onSuccess: onCreated },
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-title`} className="font-semibold">
          What is your commitment?
        </label>
        <input
          id={`${id}-title`}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Exercise, sleep well…"
          maxLength={100}
          autoFocus
          aria-invalid={errors.title ? true : undefined}
          aria-describedby={errors.title ? `${id}-title-error` : undefined}
          className="rounded-lg bg-zinc-800 p-4 text-white placeholder:text-zinc-500 aria-invalid:ring-2 aria-invalid:ring-red-500"
        />
        {errors.title && (
          <p id={`${id}-title-error`} className="text-sm text-red-400">
            {errors.title}
          </p>
        )}
      </div>

      <fieldset
        aria-describedby={errors.weekDays ? `${id}-days-error` : undefined}
        className="flex flex-col gap-3"
      >
        <legend className="mb-3 font-semibold">How often?</legend>
        {WEEK_DAYS.map((name, weekDay) => (
          <label key={name} className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={weekDays.includes(weekDay)}
              onChange={() => toggleWeekDay(weekDay)}
              className="size-5 cursor-pointer accent-green-500"
            />
            <span>{name}</span>
          </label>
        ))}
        {errors.weekDays && (
          <p id={`${id}-days-error`} className="text-sm text-red-400">
            {errors.weekDays}
          </p>
        )}
      </fieldset>

      {createHabit.isError && (
        <p role="alert" className="text-sm text-red-400">
          Could not create the habit: {createHabit.error.message}
        </p>
      )}

      <button
        type="submit"
        disabled={createHabit.isPending}
        className="flex items-center justify-center rounded-lg bg-green-600 p-4 font-semibold transition-colors hover:bg-green-500 disabled:opacity-60"
      >
        {createHabit.isPending ? "Saving…" : "Confirm"}
      </button>
    </form>
  );
}
