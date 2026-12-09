import {
  buildGrid,
  type DateOnly,
  describeCell,
  type HeatmapCell,
  type Level,
  type SummaryDay,
} from "@habits/shared";
import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, levelColors } from "@/theme";

const CELL = 24;
const GAP = 5;
const STEP = CELL + GAP;
const LABEL_WIDTH = 22;
const WEEK_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

export function weeksThatFit(width: number): number {
  return Math.max(1, Math.floor((width - LABEL_WIDTH + GAP) / STEP));
}

type SummaryHeatmapProps = {
  summary: SummaryDay[];
  today: DateOnly;
  weeks: number;
  onSelectDay: (date: DateOnly) => void;
};

export function SummaryHeatmap({
  summary,
  today,
  weeks,
  onSelectDay,
}: SummaryHeatmapProps) {
  const grid = useMemo(() => buildGrid(summary, today, weeks), [summary, today, weeks]);

  const columns = useMemo(() => {
    const byColumn: HeatmapCell[][] = Array.from({ length: weeks }, () => []);
    for (const cell of grid.cells) byColumn[cell.column]?.push(cell);
    return byColumn;
  }, [grid, weeks]);

  return (
    <View>
      <View style={[styles.months, { marginLeft: LABEL_WIDTH }]} aria-hidden>
        {grid.months.map((month) => (
          <Text key={month.column} style={[styles.month, { left: month.column * STEP }]}>
            {month.label}
          </Text>
        ))}
      </View>

      <View style={styles.row}>
        <View style={styles.weekLabels} aria-hidden>
          {WEEK_LABELS.map((label, index) => (
            <Text key={index} style={styles.weekLabel}>
              {label}
            </Text>
          ))}
        </View>

        {columns.map((cells, column) => (
          <View key={column} style={styles.column}>
            {cells.map((cell) => {
              const isToday = cell.date === today;
              const palette = levelColors[cell.level];

              return (
                <Pressable
                  key={cell.date}
                  testID={`day-${cell.date}`}
                  role="button"
                  aria-label={`${describeCell(cell)}${isToday ? ", today" : ""}`}
                  accessibilityHint="Opens the habits of this day"
                  onPress={() => onSelectDay(cell.date)}
                  style={({ pressed }) => [
                    styles.cell,
                    { backgroundColor: palette.fill, borderColor: palette.border },
                    pressed && styles.cellPressed,
                  ]}
                >
                  {isToday && <View style={styles.todayDot} />}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const LEGEND_LEVELS: Level[] = [0, 1, 2, 3, 4];

export function HeatmapLegend() {
  return (
    <View style={styles.legend} aria-hidden>
      <Text style={styles.legendText}>Less</Text>
      {LEGEND_LEVELS.map((level) => (
        <View
          key={level}
          style={[
            styles.legendCell,
            {
              backgroundColor: levelColors[level].fill,
              borderColor: levelColors[level].border,
            },
          ]}
        />
      ))}
      <Text style={styles.legendText}>More</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  months: { height: 20 },
  month: {
    position: "absolute",
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 12,
  },
  row: { flexDirection: "row" },
  weekLabels: { width: LABEL_WIDTH, gap: GAP },
  weekLabel: {
    height: CELL,
    lineHeight: CELL,
    color: colors.muted,
    fontFamily: fonts.semibold,
    fontSize: 12,
  },
  column: { gap: GAP, marginRight: GAP },
  cell: {
    width: CELL,
    height: CELL,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  cellPressed: { opacity: 0.6 },
  todayDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.text,
  },
  legend: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
  },
  legendText: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 12,
    marginHorizontal: 4,
  },
  legendCell: {
    width: 14,
    height: 14,
    borderRadius: 4,
    borderWidth: 2,
  },
});
