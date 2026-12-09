import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import type { DayDetails } from "../../lib/api";
import { renderWithClient } from "../../test/render";
import { API, server } from "../../test/server";
import { DayHabitsList } from "./DayHabitsList";

const DATE = "2024-06-24";

const day: DayDetails = {
  possibleHabits: [
    { id: "gym", title: "Gym", created_at: "2024-06-01T00:00:00.000Z" },
    { id: "read", title: "Read", created_at: "2024-06-01T00:00:00.000Z" },
  ],
  completedHabits: ["read"],
};

function mockDay(data: DayDetails = day) {
  server.use(
    http.get(`${API}/day`, ({ request }) => {
      expect(new URL(request.url).searchParams.get("date")).toBe(DATE);
      return HttpResponse.json(data);
    }),
    http.get(`${API}/summary`, () => HttpResponse.json([])),
  );
}

describe("DayHabitsList", () => {
  it("lists the habits of the day with their state and progress", async () => {
    mockDay();
    renderWithClient(<DayHabitsList date={DATE} />);

    expect(await screen.findByRole("checkbox", { name: "Gym" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Read" })).toBeChecked();
    expect(screen.getByRole("progressbar", { name: "Day progress" })).toHaveAttribute(
      "aria-valuenow",
      "50",
    );
  });

  it("checks a habit right away and saves it", async () => {
    mockDay();
    let toggled: unknown;
    server.use(
      http.patch(`${API}/habits/:id/toggle`, async ({ params, request }) => {
        toggled = { id: params.id, body: await request.json() };
        await delay(50);
        return HttpResponse.json({ date: DATE, completed: true });
      }),
    );
    const user = userEvent.setup();
    renderWithClient(<DayHabitsList date={DATE} />);

    await user.click(await screen.findByRole("checkbox", { name: "Gym" }));

    // Optimistic: checked before the server answers.
    expect(screen.getByRole("checkbox", { name: "Gym" })).toBeChecked();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
    await waitFor(() => expect(toggled).toEqual({ id: "gym", body: { date: DATE } }));
  });

  it("reverts and explains when saving fails", async () => {
    mockDay();
    server.use(
      http.patch(`${API}/habits/:id/toggle`, () =>
        HttpResponse.json({ message: "Habit is not scheduled for this day" }, { status: 422 }),
      ),
    );
    const user = userEvent.setup();
    renderWithClient(<DayHabitsList date={DATE} />);

    await user.click(await screen.findByRole("checkbox", { name: "Gym" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not save your change: Habit is not scheduled for this day",
    );
    expect(screen.getByRole("checkbox", { name: "Gym" })).not.toBeChecked();
  });

  it("explains when no habits were scheduled", async () => {
    mockDay({ possibleHabits: [], completedHabits: [] });
    renderWithClient(<DayHabitsList date={DATE} />);

    expect(await screen.findByText("No habits were scheduled for this day.")).toBeInTheDocument();
  });

  it("shows an error when the day cannot be loaded", async () => {
    server.use(http.get(`${API}/day`, () => HttpResponse.json({}, { status: 500 })));
    renderWithClient(<DayHabitsList date={DATE} />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not load the habits for this day.",
    );
  });
});
