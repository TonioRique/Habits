import { describe, expect, it } from "vitest";
import { buildGrid, levelFor, moveFocus } from "./grid";

// 2024-06-26 is a Wednesday.
const TODAY = "2024-06-26";

describe("levelFor", () => {
  it.each([
    [0, 3, 0],
    [1, 0, 0],
    [1, 10, 1],
    [1, 4, 1],
    [2, 4, 2],
    [3, 4, 3],
    [4, 4, 4],
    [5, 4, 4],
  ])("%i of %i habits is level %i", (completed, amount, level) => {
    expect(levelFor(completed, amount)).toBe(level);
  });
});

describe("buildGrid", () => {
  it("ends on today and starts on a Sunday", () => {
    const grid = buildGrid([], TODAY, 2);

    expect(grid.firstDate).toBe("2024-06-16");
    expect(grid.cells.at(0)).toMatchObject({ date: "2024-06-16", column: 0, row: 0 });
    expect(grid.cells.at(-1)).toMatchObject({ date: TODAY, column: 1, row: 3 });
  });

  it("leaves out days after today", () => {
    const grid = buildGrid([], TODAY, 2);

    // One full week plus Sunday to Wednesday.
    expect(grid.cells).toHaveLength(7 + 4);
  });

  it("fills cells from the summary", () => {
    const grid = buildGrid([{ date: "2024-06-24", completed: 2, amount: 4 }], TODAY, 1);

    expect(grid.cells.find((cell) => cell.date === "2024-06-24")).toMatchObject({
      completed: 2,
      amount: 4,
      level: 2,
    });
  });

  it("labels the column where each month starts", () => {
    // First column is the week of 2024-04-07, so April gets 4 columns.
    const grid = buildGrid([], TODAY, 12);

    expect(grid.months).toEqual([
      { column: 0, label: "Apr" },
      { column: 4, label: "May" },
      { column: 8, label: "Jun" },
    ]);
  });

  it("drops a crowded label on the first column", () => {
    // First column is the week of 2024-04-21: April would get only 2 columns.
    const grid = buildGrid([], TODAY, 10);

    expect(grid.months.map((month) => month.label)).toEqual(["May", "Jun"]);
  });
});

describe("moveFocus", () => {
  const first = "2024-06-16";

  it.each([
    ["ArrowDown", "2024-06-21"],
    ["ArrowUp", "2024-06-19"],
    ["ArrowLeft", "2024-06-13"],
    ["Home", "2024-06-09"],
    ["End", TODAY],
    ["Tab", "2024-06-20"],
  ])("%s from 2024-06-20 goes to %s", (key, expected) => {
    expect(moveFocus("2024-06-20", key, "2024-06-09", TODAY)).toBe(expected);
  });

  it("does not move past today or before the first day", () => {
    expect(moveFocus("2024-06-20", "ArrowRight", first, TODAY)).toBe("2024-06-20");
    expect(moveFocus(first, "ArrowUp", first, TODAY)).toBe(first);
  });
});
