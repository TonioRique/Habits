import { fireEvent, render, screen } from "@testing-library/react-native";
import { SummaryHeatmap, weeksThatFit } from "./SummaryHeatmap";

const TODAY = "2024-06-26";

describe("SummaryHeatmap", () => {
  it("labels every day up to today with its progress", async () => {
    await render(
      <SummaryHeatmap
        summary={[{ date: "2024-06-24", completed: 2, amount: 3 }]}
        today={TODAY}
        weeks={2}
        onSelectDay={jest.fn()}
      />,
    );

    expect(screen.getAllByRole("button")).toHaveLength(7 + 4);
    expect(
      screen.getByRole("button", {
        name: "Monday, June 24, 2024: 2 of 3 habits completed",
      }),
    ).toBeOnTheScreen();
    expect(
      screen.getByRole("button", {
        name: "Wednesday, June 26, 2024: no habits completed, today",
      }),
    ).toBeOnTheScreen();
  });

  it("opens the day that was pressed", async () => {
    const onSelectDay = jest.fn();
    await render(
      <SummaryHeatmap summary={[]} today={TODAY} weeks={1} onSelectDay={onSelectDay} />,
    );

    await fireEvent.press(screen.getByRole("button", { name: /June 25, 2024/ }));

    expect(onSelectDay).toHaveBeenCalledWith("2024-06-25");
  });

  it("fits as many weeks as the width allows", () => {
    expect(weeksThatFit(335)).toBe(10);
    expect(weeksThatFit(336)).toBe(11);
    expect(weeksThatFit(10)).toBe(1);
  });
});
