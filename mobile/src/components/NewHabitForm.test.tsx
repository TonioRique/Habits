import { fireEvent, screen } from "@testing-library/react-native";
import { mockApi, renderWithClient } from "@/test/utils";
import { NewHabitForm } from "./NewHabitForm";

describe("NewHabitForm", () => {
  beforeEach(() => {
    jest.useFakeTimers({ doNotFake: ["nextTick", "setImmediate", "setTimeout"] });
    jest.setSystemTime(new Date(2024, 5, 26, 10));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("explains what is missing instead of sending the form", async () => {
    const fetchMock = mockApi(() => undefined);
    await renderWithClient(<NewHabitForm onCreated={jest.fn()} />);

    await fireEvent.press(screen.getByRole("button", { name: "Create habit" }));

    expect(screen.getByText("Enter a habit.")).toBeOnTheScreen();
    expect(screen.getByText("Choose at least one day.")).toBeOnTheScreen();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("creates the habit starting today", async () => {
    const onCreated = jest.fn();
    const fetchMock = mockApi((url) =>
      url.pathname === "/habits" ? { status: 201, body: { id: "new" } } : undefined,
    );
    await renderWithClient(<NewHabitForm onCreated={onCreated} />);

    await fireEvent.changeText(
      screen.getByLabelText("What is your commitment?"),
      "  Stretch  ",
    );
    await fireEvent.press(screen.getByRole("checkbox", { name: "Friday" }));
    await fireEvent.press(screen.getByRole("checkbox", { name: "Monday" }));
    await fireEvent.press(screen.getByRole("button", { name: "Create habit" }));

    await screen.findByRole("button", { name: "Create habit" });
    expect(onCreated).toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledWith(
      "http://api.test/habits",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          title: "Stretch",
          weekDays: [1, 5],
          startDate: "2024-06-26",
        }),
      }),
    );
  });
});
