import { type KeyboardEvent, useId, useMemo, useRef, useState } from "react";
import type { SummaryDay } from "../../lib/api";
import type { DateOnly } from "../../lib/date";
import { buildGrid, describeCell, type HeatmapCell, type Level, moveFocus } from "./grid";

const CELL = 14;
const GAP = 4;
const STEP = CELL + GAP;
const LEFT = 30; // room for week day labels
const TOP = 20; // room for month labels

const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const LEVEL_FILL: Record<Level, string> = {
  0: "fill-zinc-900 stroke-zinc-800",
  1: "fill-violet-950 stroke-violet-900",
  2: "fill-violet-800 stroke-violet-700",
  3: "fill-violet-600 stroke-violet-500",
  4: "fill-violet-500 stroke-violet-400",
};

type SummaryHeatmapProps = {
  summary: SummaryDay[];
  today: DateOnly;
  weeks?: number;
  selectedDate?: DateOnly | null;
  /** Called with the chosen day and its element, to anchor a popover. */
  onSelectDay: (date: DateOnly, element: SVGRectElement) => void;
};

export function SummaryHeatmap({
  summary,
  today,
  weeks = 20,
  selectedDate = null,
  onSelectDay,
}: SummaryHeatmapProps) {
  const grid = useMemo(() => buildGrid(summary, today, weeks), [summary, today, weeks]);
  const [focusedDate, setFocusedDate] = useState<DateOnly>(selectedDate ?? today);
  const cellRefs = useRef(new Map<DateOnly, SVGRectElement>());
  const helpId = useId();

  // Keep the roving tab stop inside the visible range if `today` moves.
  const tabStop =
    focusedDate >= grid.firstDate && focusedDate <= grid.lastDate ? focusedDate : today;

  const todayCell = grid.cells.find((cell) => cell.date === today);
  const width = LEFT + weeks * STEP;
  const height = TOP + 7 * STEP;

  function handleKeyDown(event: KeyboardEvent<SVGRectElement>, cell: HeatmapCell) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelectDay(cell.date, event.currentTarget);
      return;
    }

    const next = moveFocus(cell.date, event.key, grid.firstDate, grid.lastDate);
    if (next === cell.date) return;

    event.preventDefault();
    setFocusedDate(next);
    cellRefs.current.get(next)?.focus();
  }

  return (
    <svg
      role="grid"
      aria-label={`Habit completion for the last ${weeks} weeks`}
      aria-describedby={helpId}
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full min-w-[480px] max-w-[640px] select-none"
    >
      <desc id={helpId}>
        Use the arrow keys to move between days and Enter to open a day.
      </desc>

      <g aria-hidden="true" className="fill-zinc-500 text-[10px]">
        {grid.months.map((month) => (
          <text key={month.column} x={LEFT + month.column * STEP} y={TOP - 8}>
            {month.label}
          </text>
        ))}
        {WEEK_DAYS.map((day, row) =>
          row % 2 === 1 ? (
            <text key={day} x={0} y={TOP + row * STEP + CELL - 3}>
              {day}
            </text>
          ) : null,
        )}
      </g>

      {WEEK_DAYS.map((day, row) => (
        <g key={day} role="row" aria-label={day}>
          {grid.cells
            .filter((cell) => cell.row === row)
            .map((cell) => (
              <rect
                key={cell.date}
                ref={(element) => {
                  if (element) cellRefs.current.set(cell.date, element);
                  else cellRefs.current.delete(cell.date);
                }}
                role="gridcell"
                aria-label={describeCell(cell)}
                aria-selected={cell.date === selectedDate}
                aria-current={cell.date === today ? "date" : undefined}
                data-level={cell.level}
                tabIndex={cell.date === tabStop ? 0 : -1}
                x={LEFT + cell.column * STEP}
                y={TOP + row * STEP}
                width={CELL}
                height={CELL}
                rx={3}
                className={`${LEVEL_FILL[cell.level]} cursor-pointer outline-none transition-colors hover:brightness-125 focus-visible:stroke-white focus-visible:stroke-2 ${
                  cell.date === selectedDate ? "stroke-white stroke-2" : ""
                }`}
                onClick={(event) => {
                  setFocusedDate(cell.date);
                  onSelectDay(cell.date, event.currentTarget);
                }}
                onKeyDown={(event) => handleKeyDown(event, cell)}
                onFocus={() => setFocusedDate(cell.date)}
              />
            ))}
        </g>
      ))}

      {todayCell && (
        <circle
          aria-hidden="true"
          data-testid="today-marker"
          cx={LEFT + todayCell.column * STEP + CELL / 2}
          cy={TOP + todayCell.row * STEP + CELL / 2}
          r={2}
          className="pointer-events-none fill-white"
        />
      )}
    </svg>
  );
}

export function HeatmapLegend() {
  const levels: Level[] = [0, 1, 2, 3, 4];

  return (
    <div className="flex items-center gap-1.5 text-xs text-zinc-500" aria-hidden="true">
      <span className="mr-1">Less</span>
      <svg width={levels.length * STEP} height={CELL}>
        {levels.map((level) => (
          <rect
            key={level}
            x={level * STEP}
            width={CELL}
            height={CELL}
            rx={3}
            className={LEVEL_FILL[level]}
          />
        ))}
      </svg>
      <span className="ml-1">More</span>
    </div>
  );
}
