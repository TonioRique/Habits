import { expect, type Page, test } from "@playwright/test";

const WEEK_DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

async function todayLabel(page: Page) {
  return page.evaluate(() =>
    new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
  );
}

async function todayWeekDay(page: Page) {
  return WEEK_DAYS[await page.evaluate(() => new Date().getDay())]!;
}

async function createHabitForToday(page: Page, title: string) {
  await page.getByRole("button", { name: "New habit" }).click();
  const dialog = page.getByRole("dialog", { name: "Create habit" });
  await dialog.getByLabel("What is your commitment?").fill(title);
  await dialog.getByRole("checkbox", { name: await todayWeekDay(page) }).check();
  await dialog.getByRole("button", { name: "Confirm" }).click();
  await expect(dialog).toBeHidden();
}

test("create a habit, complete it today and see the heatmap update", async ({ page }) => {
  await page.goto("/");
  const today = await todayLabel(page);
  const todayCell = page.getByRole("gridcell", { name: new RegExp(today) });

  await expect(todayCell).toHaveAccessibleName(/no habits completed/);

  await createHabitForToday(page, "Drink water");

  await todayCell.click();
  const popover = page.getByRole("dialog");
  const habit = popover.getByRole("checkbox", { name: "Drink water" });
  await expect(habit).not.toBeChecked();
  const saved = page.waitForResponse(
    (response) => response.url().includes("/toggle") && response.ok(),
  );
  await habit.click();
  await expect(habit).toBeChecked();
  await saved;

  await expect(popover.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  await expect(todayCell).toHaveAccessibleName(/1 of 1 habits completed/);
  await expect(todayCell).toHaveAttribute("data-level", "4");

  await page.reload();
  await expect(
    page.getByRole("gridcell", { name: new RegExp(`${today}: 1 of 1 habits completed`) }),
  ).toBeVisible();
});

test("complete a habit using only the keyboard", async ({ page }) => {
  await page.goto("/");
  await createHabitForToday(page, "Read a chapter");

  await page.keyboard.press("Tab");
  const today = await todayLabel(page);
  const todayCell = page.getByRole("gridcell", { name: new RegExp(today) });
  await expect(todayCell).toBeFocused();

  await page.keyboard.press("Enter");
  const habit = page
    .getByRole("dialog")
    .getByRole("checkbox", { name: "Read a chapter" });
  await habit.focus();
  await page.keyboard.press("Space");
  await expect(habit).toBeChecked();

  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(todayCell).toBeFocused();
});
