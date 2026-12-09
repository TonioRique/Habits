import { describe, expect, it } from "vitest";
import { hasErrors, toggleWeekDay, validateHabitForm } from "./habit-form";

describe("validateHabitForm", () => {
  it("requires a title that is not only spaces", () => {
    expect(validateHabitForm("   ", [1])).toEqual({ title: "Enter a habit." });
  });

  it("requires at least one week day", () => {
    expect(validateHabitForm("Read", [])).toEqual({
      weekDays: "Choose at least one day.",
    });
  });

  it("accepts a title and a week day", () => {
    const errors = validateHabitForm("Read", [2]);

    expect(errors).toEqual({});
    expect(hasErrors(errors)).toBe(false);
  });
});

describe("toggleWeekDay", () => {
  it("adds a day in week order", () => {
    expect(toggleWeekDay([1, 5], 3)).toEqual([1, 3, 5]);
  });

  it("removes a day that was selected", () => {
    expect(toggleWeekDay([1, 3, 5], 3)).toEqual([1, 5]);
  });
});
