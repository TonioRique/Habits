import type { DateOnly } from "./date";

export type Habit = {
  id: string;
  title: string;
  created_at: string;
};

export type DayDetails = {
  possibleHabits: Habit[];
  completedHabits: string[];
};

export type SummaryDay = {
  date: DateOnly;
  completed: number;
  amount: number;
};

export type NewHabit = {
  title: string;
  weekDays: number[];
  startDate?: DateOnly;
};

export type ToggleResult = {
  date: DateOnly;
  completed: boolean;
};
