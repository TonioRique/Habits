import type { DayDetails } from "@habits/shared";
import { fireEvent, screen } from "@testing-library/react-native";
import { mockApi, renderWithClient } from "@/test/utils";
import { DayHabitsList } from "./DayHabitsList";

const DATE = "2024-06-24";

const day: DayDetails = {
  possibleHabits: [
    { id: "gym", title: "Gym", created_at: "2024-06-01T00:00:00.000Z" },
    { id: "read", title: "Read", created_at: "2024-06-01T00:00:00.000Z" },
  ],
  completedHabits: ["gym"],
};

describe("DayHabitsList", () => {
  it("shows the habits of the day and the progress", async () => {
    mockApi((url) => (url.pathname === "/day" ? { body: day } : undefined));

    await renderWithClient(<DayHabitsList date={DATE} />);

    expect(await screen.findByRole("checkbox", { name: "Gym" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Read" })).not.toBeChecked();
    expect(
      screen.getByRole("progressbar", { name: "Day progress" }),
    ).toHaveAccessibilityValue({
      min: 0,
      max: 2,
      now: 1,
    });
  });

  it("marks a habit right away and saves it", async () => {
    let completed = ["gym"];
    const fetchMock = mockApi((url) => {
      if (url.pathname === "/day")
        return { body: { ...day, completedHabits: completed } };
      if (url.pathname === "/habits/read/toggle") {
        completed = [...completed, "read"];
        return { body: { date: DATE, completed: true } };
      }
      return undefined;
    });

    await renderWithClient(<DayHabitsList date={DATE} />);
    await fireEvent.press(await screen.findByRole("checkbox", { name: "Read" }));

    expect(screen.getByRole("checkbox", { name: "Read" })).toBeChecked();
    expect(fetchMock).toHaveBeenCalledWith(
      "http://api.test/habits/read/toggle",
      expect.objectContaining({ method: "PATCH", body: JSON.stringify({ date: DATE }) }),
    );
  });

  it("undoes the change and explains when saving fails", async () => {
    mockApi((url) => {
      if (url.pathname === "/day") return { body: day };
      if (url.pathname === "/habits/read/toggle") {
        return { status: 422, body: { message: "This day is in the future" } };
      }
      return undefined;
    });

    await renderWithClient(<DayHabitsList date={DATE} />);
    await fireEvent.press(await screen.findByRole("checkbox", { name: "Read" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not save your change: This day is in the future",
    );
    expect(screen.getByRole("checkbox", { name: "Read" })).not.toBeChecked();
  });

  it("says so when no habit was scheduled", async () => {
    mockApi(() => ({ body: { possibleHabits: [], completedHabits: [] } }));

    await renderWithClient(<DayHabitsList date={DATE} />);

    expect(
      await screen.findByText("No habits were scheduled for this day."),
    ).toBeOnTheScreen();
  });
});
