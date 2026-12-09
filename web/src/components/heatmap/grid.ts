import type { SummaryDay } from "../../lib/api";
import {
  addDays,
  type DateOnly,
  formatLongDate,
  fromDateOnly,
  weekDayOf,
} from "../../lib/date";

export type Level = 0 | 1 | 2 | 3 | 4;

export type HeatmapCell = {
  date: DateOnly;
  column: number;
  row: number; // 0 = Sunday … 6 = Saturday
  completed: number;
  amount: number;
  level: Level;
};

export type MonthLabel = { column: number; label: string };

export type HeatmapGrid = {
  cells: HeatmapCell[];
  months: MonthLabel[];
  firstDate: DateOnly;
  lastDate: DateOnly;
};

/** Maps a completion ratio to one of five color steps. */
export function levelFor(completed: number, amount: number): Level {
  if (completed <= 0 || amount <= 0) return 0;
  const ratio = Math.min(completed / amount, 1);
  return Math.max(1, Math.ceil(ratio * 4)) as Level;
}

const monthName = new Intl.DateTimeFormat("en-US", { month: "short" });

/**
 * Lays out `weeks` columns ending with the week that contains `today`.
 * Days after `today` are left out.
 */
export function buildGrid(
  summary: SummaryDay[],
  today: DateOnly,
  weeks: number,
): HeatmapGrid {
  const byDate = new Map(summary.map((day) => [day.date, day]));
  const lastWeekStart = addDays(today, -weekDayOf(today));
  const firstDate = addDays(lastWeekStart, -7 * (weeks - 1));

  const cells: HeatmapCell[] = [];
  const months: MonthLabel[] = [];
  let previousMonth = -1;

  for (let column = 0; column < weeks; column++) {
    const weekStart = addDays(firstDate, column * 7);
    const month = fromDateOnly(weekStart).getMonth();

    // Label a column when a new month starts. Labels need about 3 columns of
    // room: a crowded label on the first (partial) month gives way to the
    // next one; any other crowded label is skipped.
    if (month !== previousMonth) {
      const label = { column, label: monthName.format(fromDateOnly(weekStart)) };
      const lastLabel = months.at(-1);

      if (!lastLabel || column - lastLabel.column >= 3) {
        months.push(label);
      } else if (lastLabel.column === 0) {
        months[months.length - 1] = label;
      }
      previousMonth = month;
    }

    for (let row = 0; row < 7; row++) {
      const date = addDays(weekStart, row);
      if (date > today) break;

      const day = byDate.get(date);
      const completed = day?.completed ?? 0;
      const amount = day?.amount ?? 0;

      cells.push({ date, column, row, completed, amount, level: levelFor(completed, amount) });
    }
  }

  return { cells, months, firstDate, lastDate: today };
}

/** The date reached by an arrow key, clamped to the visible range. */
export function moveFocus(
  date: DateOnly,
  key: string,
  firstDate: DateOnly,
  lastDate: DateOnly,
): DateOnly {
  const offsets: Record<string, number> = {
    ArrowUp: -1,
    ArrowDown: 1,
    ArrowLeft: -7,
    ArrowRight: 7,
  };

  if (key === "Home") return firstDate;
  if (key === "End") return lastDate;

  const offset = offsets[key];
  if (offset === undefined) return date;

  const next = addDays(date, offset);
  if (next < firstDate || next > lastDate) return date;
  return next;
}

/** Accessible name of a day, e.g. "Monday, June 24, 2024: 2 of 4 habits completed". */
export function describeCell(
  cell: Pick<HeatmapCell, "date" | "completed" | "amount">,
): string {
  const date = formatLongDate(cell.date);
  // Days missing from the summary had no activity; their schedule is unknown here.
  if (cell.completed === 0) return `${date}: no habits completed`;
  return `${date}: ${cell.completed} of ${cell.amount} habits completed`;
}
