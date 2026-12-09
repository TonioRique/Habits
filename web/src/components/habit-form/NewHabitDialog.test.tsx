import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithClient } from "../../test/render";
import { API, server } from "../../test/server";
import { NewHabitDialog } from "./NewHabitDialog";

async function openDialog() {
  const user = userEvent.setup();
  renderWithClient(<NewHabitDialog />);
  await user.click(screen.getByRole("button", { name: "New habit" }));
  return user;
}

describe("NewHabitDialog", () => {
  beforeEach(() => {
    // Late evening in local time: the habit must start on this local day.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2024, 5, 24, 23, 30));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("opens an accessible dialog with the title field focused", async () => {
    await openDialog();

    expect(screen.getByRole("dialog", { name: "Create habit" })).toBeInTheDocument();
    expect(screen.getByLabelText("What is your commitment?")).toHaveFocus();
  });

  it("shows what is missing instead of sending an invalid habit", async () => {
    const user = await openDialog();

    await user.click(screen.getByRole("button", { name: "Confirm" }));

    expect(screen.getByLabelText("What is your commitment?")).toHaveAccessibleDescription(
      "Enter a habit.",
    );
    expect(screen.getByRole("group", { name: "How often?" })).toHaveAccessibleDescription(
      "Choose at least one day.",
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("creates the habit and closes", async () => {
    let body: unknown;
    server.use(
      http.post(`${API}/habits`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ id: "new" }, { status: 201 });
      }),
    );
    const user = await openDialog();

    await user.type(screen.getByLabelText("What is your commitment?"), "  Meditate ");
    await user.click(screen.getByRole("checkbox", { name: "Wednesday" }));
    await user.click(screen.getByRole("checkbox", { name: "Monday" }));
    await user.click(screen.getByRole("button", { name: "Confirm" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(body).toEqual({ title: "Meditate", weekDays: [1, 3], startDate: "2024-06-24" });
    expect(screen.getByRole("button", { name: "New habit" })).toHaveFocus();
  });

  it("keeps the form open and explains when the server fails", async () => {
    server.use(
      http.post(`${API}/habits`, () =>
        HttpResponse.json({ message: "Internal server error" }, { status: 500 }),
      ),
    );
    const user = await openDialog();

    await user.type(screen.getByLabelText("What is your commitment?"), "Meditate");
    await user.click(screen.getByRole("checkbox", { name: "Friday" }));
    await user.click(screen.getByRole("button", { name: "Confirm" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not create the habit: Internal server error",
    );
    expect(screen.getByLabelText("What is your commitment?")).toHaveValue("Meditate");
  });
});
