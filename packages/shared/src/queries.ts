import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { HabitsApi } from "./api-client";
import type { DateOnly } from "./date";
import type { DayDetails, NewHabit, SummaryDay } from "./types";

export const queryKeys = {
  summary: ["summary"] as const,
  day: (date: DateOnly) => ["day", date] as const,
};

export function upsertSummaryDay(summary: SummaryDay[], day: SummaryDay): SummaryDay[] {
  const others = summary.filter((item) => item.date !== day.date);
  return [...others, day].sort((a, b) => a.date.localeCompare(b.date));
}

type ToggleVariables = { habitId: string; date: DateOnly };
type ToggleContext = { previousDay?: DayDetails; previousSummary?: SummaryDay[] };

export function createHabitHooks(api: HabitsApi) {
  function useSummary() {
    return useQuery({ queryKey: queryKeys.summary, queryFn: api.getSummary });
  }

  function useDay(date: DateOnly) {
    return useQuery({
      queryKey: queryKeys.day(date),
      queryFn: () => api.getDay(date),
    });
  }

  function useCreateHabit() {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn: (habit: NewHabit) => api.createHabit(habit),
      onSuccess: () => queryClient.invalidateQueries(),
    });
  }

  function useToggleHabit() {
    const queryClient = useQueryClient();

    return useMutation<unknown, Error, ToggleVariables, ToggleContext>({
      mutationFn: ({ habitId, date }) => api.toggleHabit(habitId, date),

      onMutate: async ({ habitId, date }) => {
        await Promise.all([
          queryClient.cancelQueries({ queryKey: queryKeys.day(date) }),
          queryClient.cancelQueries({ queryKey: queryKeys.summary }),
        ]);

        const previousDay = queryClient.getQueryData<DayDetails>(queryKeys.day(date));
        const previousSummary = queryClient.getQueryData<SummaryDay[]>(queryKeys.summary);

        if (previousDay) {
          const wasCompleted = previousDay.completedHabits.includes(habitId);
          const completedHabits = wasCompleted
            ? previousDay.completedHabits.filter((id) => id !== habitId)
            : [...previousDay.completedHabits, habitId];

          queryClient.setQueryData<DayDetails>(queryKeys.day(date), {
            ...previousDay,
            completedHabits,
          });

          queryClient.setQueryData<SummaryDay[]>(queryKeys.summary, (summary = []) =>
            upsertSummaryDay(summary, {
              date,
              completed: completedHabits.length,
              amount: previousDay.possibleHabits.length,
            }),
          );
        }

        return { previousDay, previousSummary };
      },

      onError: (_error, { date }, context) => {
        if (context?.previousDay) {
          queryClient.setQueryData(queryKeys.day(date), context.previousDay);
        }
        if (context?.previousSummary) {
          queryClient.setQueryData(queryKeys.summary, context.previousSummary);
        }
      },

      onSettled: (_data, _error, { date }) =>
        Promise.all([
          queryClient.invalidateQueries({ queryKey: queryKeys.day(date) }),
          queryClient.invalidateQueries({ queryKey: queryKeys.summary }),
        ]),
    });
  }

  return { useSummary, useDay, useCreateHabit, useToggleHabit };
}
