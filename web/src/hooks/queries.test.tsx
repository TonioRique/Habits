import { QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import type { DayDetails, SummaryDay } from "../lib/api";
import { createTestQueryClient } from "../test/render";
import { API, server } from "../test/server";
import { queryKeys, upsertSummaryDay, useToggleHabit } from "./queries";

const DATE = "2024-06-24";

const day: DayDetails = {
  possibleHabits: [
    { id: "gym", title: "Gym", created_at: "2024-06-01T00:00:00.000Z" },
    { id: "read", title: "Read", created_at: "2024-06-01T00:00:00.000Z" },
  ],
  completedHabits: [],
};

function setup() {
  const queryClient = createTestQueryClient();
  queryClient.setQueryData(queryKeys.day(DATE), day);
  queryClient.setQueryData<SummaryDay[]>(queryKeys.summary, []);

  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useToggleHabit(), { wrapper });

  return { queryClient, result };
}

describe("useToggleHabit", () => {
  it("updates the day and the summary before the server answers", async () => {
    server.use(
      http.patch(`${API}/habits/:id/toggle`, async () => {
        await delay("infinite");
        return HttpResponse.json({});
      }),
    );
    const { queryClient, result } = setup();

    act(() => result.current.mutate({ habitId: "gym", date: DATE }));

    await waitFor(() => {
      expect(
        queryClient.getQueryData<DayDetails>(queryKeys.day(DATE))?.completedHabits,
      ).toEqual(["gym"]);
    });
    expect(queryClient.getQueryData(queryKeys.summary)).toEqual([
      { date: DATE, completed: 1, amount: 2 },
    ]);
  });

  it("rolls back when the server rejects the change", async () => {
    server.use(
      http.patch(`${API}/habits/:id/toggle`, () =>
        HttpResponse.json({ message: "Nope" }, { status: 422 }),
      ),
      // Refetches after the error keep returning the original state.
      http.get(`${API}/day`, () => HttpResponse.json(day)),
      http.get(`${API}/summary`, () => HttpResponse.json([])),
    );
    const { queryClient, result } = setup();

    act(() => result.current.mutate({ habitId: "gym", date: DATE }));

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(
      queryClient.getQueryData<DayDetails>(queryKeys.day(DATE))?.completedHabits,
    ).toEqual([]);
    expect(queryClient.getQueryData(queryKeys.summary)).toEqual([]);
  });
});

describe("upsertSummaryDay", () => {
  it("replaces an existing day and keeps the list sorted", () => {
    const summary = [
      { date: "2024-06-25", completed: 1, amount: 1 },
      { date: "2024-06-23", completed: 0, amount: 1 },
    ];

    expect(
      upsertSummaryDay(summary, { date: "2024-06-25", completed: 0, amount: 1 }),
    ).toEqual([
      { date: "2024-06-23", completed: 0, amount: 1 },
      { date: "2024-06-25", completed: 0, amount: 1 },
    ]);
  });
});
