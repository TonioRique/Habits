export const WEEK_DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export type HabitFormErrors = { title?: string; weekDays?: string };

export function validateHabitForm(title: string, weekDays: number[]): HabitFormErrors {
  const errors: HabitFormErrors = {};
  if (!title.trim()) errors.title = "Enter a habit.";
  if (weekDays.length === 0) errors.weekDays = "Choose at least one day.";
  return errors;
}

export function hasErrors(errors: HabitFormErrors): boolean {
  return Boolean(errors.title || errors.weekDays);
}

export function toggleWeekDay(weekDays: number[], weekDay: number): number[] {
  return weekDays.includes(weekDay)
    ? weekDays.filter((day) => day !== weekDay)
    : [...weekDays, weekDay].sort((a, b) => a - b);
}
