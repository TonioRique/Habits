import { createHabitHooks } from "@habits/shared";
import { api } from "../lib/api";

export { queryKeys, upsertSummaryDay } from "@habits/shared";

export const { useSummary, useDay, useCreateHabit, useToggleHabit } =
  createHabitHooks(api);
