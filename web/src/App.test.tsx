import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { renderWithClient } from "./test/render";
import { API, server } from "./test/server";

describe("App", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2024, 5, 26, 12, 0)); // Wednesday
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("opens the details of a day from the heatmap and returns focus on close", async () => {
    server.use(
      http.get(`${API}/summary`, () =>
        HttpResponse.json([{ date: "2024-06-24", completed: 1, amount: 2 }]),
      ),
      http.get(`${API}/day`, () =>
        HttpResponse.json({
          possibleHabits: [
            { id: "gym", title: "Gym", created_at: "2024-06-01T00:00:00.000Z" },
            { id: "read", title: "Read", created_at: "2024-06-01T00:00:00.000Z" },
          ],
          completedHabits: ["gym"],
        }),
      ),
    );
    const user = userEvent.setup();
    renderWithClient(<App />);

    const cell = await screen.findByRole("gridcell", {
      name: "Monday, June 24, 2024: 1 of 2 habits completed",
    });
    await user.click(cell);

    const popover = await screen.findByRole("dialog");
    expect(within(popover).getByRole("heading", { name: "June 24, 2024" })).toBeInTheDocument();
    expect(await within(popover).findByRole("checkbox", { name: "Gym" })).toBeChecked();

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(cell).toHaveFocus();
  });

  it("offers a retry when the summary fails to load", async () => {
    let calls = 0;
    server.use(
      http.get(`${API}/summary`, () => {
        calls++;
        return calls === 1
          ? HttpResponse.json({}, { status: 500 })
          : HttpResponse.json([]);
      }),
    );
    const user = userEvent.setup();
    renderWithClient(<App />);

    await user.click(await screen.findByRole("button", { name: "Try again" }));

    expect(await screen.findByRole("grid")).toBeInTheDocument();
  });
});
