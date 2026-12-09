import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SummaryHeatmap } from "./SummaryHeatmap";

// 2024-06-26 is a Wednesday.
const TODAY = "2024-06-26";

function setup(props: Partial<Parameters<typeof SummaryHeatmap>[0]> = {}) {
  const onSelectDay = vi.fn();
  render(
    <SummaryHeatmap
      summary={[
        { date: "2024-06-24", completed: 2, amount: 4 },
        { date: "2024-06-25", completed: 3, amount: 3 },
      ]}
      today={TODAY}
      weeks={2}
      onSelectDay={onSelectDay}
      {...props}
    />,
  );
  return { onSelectDay, user: userEvent.setup() };
}

describe("SummaryHeatmap", () => {
  it("describes every day for screen readers", () => {
    setup();

    expect(screen.getByRole("grid", { name: /last 2 weeks/ })).toBeInTheDocument();
    expect(screen.getAllByRole("gridcell")).toHaveLength(11);
    expect(
      screen.getByRole("gridcell", {
        name: "Monday, June 24, 2024: 2 of 4 habits completed",
      }),
    ).toHaveAttribute("data-level", "2");
    expect(
      screen.getByRole("gridcell", { name: /June 23, 2024: no habits scheduled/ }),
    ).toHaveAttribute("data-level", "0");
  });

  it("marks today and makes it the only tab stop", () => {
    setup();

    const todayCell = screen.getByRole("gridcell", { name: /June 26/ });
    expect(todayCell).toHaveAttribute("aria-current", "date");
    expect(todayCell).toHaveAttribute("tabindex", "0");
    expect(
      screen.getAllByRole("gridcell").filter((cell) => cell.getAttribute("tabindex") === "0"),
    ).toHaveLength(1);
  });

  it("moves focus with the arrow keys", async () => {
    const { user } = setup();

    await user.tab();
    expect(screen.getByRole("gridcell", { name: /June 26/ })).toHaveFocus();

    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("gridcell", { name: /June 25/ })).toHaveFocus();

    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("gridcell", { name: /June 18/ })).toHaveFocus();

    // Tabbing away and back returns to the last focused day.
    await user.tab();
    await user.tab({ shift: true });
    expect(screen.getByRole("gridcell", { name: /June 18/ })).toHaveFocus();
  });

  it("selects a day with Enter, Space or a click", async () => {
    const { user, onSelectDay } = setup();

    await user.tab();
    await user.keyboard("{Enter}");
    expect(onSelectDay).toHaveBeenLastCalledWith(TODAY, expect.any(SVGElement));

    await user.keyboard("{ArrowUp}[Space]");
    expect(onSelectDay).toHaveBeenLastCalledWith("2024-06-25", expect.any(SVGElement));

    await user.click(screen.getByRole("gridcell", { name: /June 17/ }));
    expect(onSelectDay).toHaveBeenLastCalledWith("2024-06-17", expect.any(SVGElement));
  });

  it("shows the selected day", () => {
    setup({ selectedDate: "2024-06-24" });

    expect(screen.getByRole("gridcell", { name: /June 24/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });
});
