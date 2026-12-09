import type { DateOnly } from "@habits/shared";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useDay, useToggleHabit } from "@/lib/api";
import { colors } from "@/theme";
import { Checkbox } from "./Checkbox";
import { ErrorMessage, InfoMessage } from "./Message";
import { ProgressBar } from "./ProgressBar";

type DayHabitsListProps = {
  date: DateOnly;
};

export function DayHabitsList({ date }: DayHabitsListProps) {
  const day = useDay(date);
  const toggle = useToggleHabit();

  if (day.isPending) {
    return <ActivityIndicator color={colors.accent} aria-label="Loading habits" />;
  }

  if (day.isError) {
    return <ErrorMessage>Could not load the habits for this day.</ErrorMessage>;
  }

  const { possibleHabits, completedHabits } = day.data;

  if (possibleHabits.length === 0) {
    return <InfoMessage>No habits were scheduled for this day.</InfoMessage>;
  }

  return (
    <View style={styles.container}>
      <ProgressBar
        label="Day progress"
        completed={completedHabits.length}
        amount={possibleHabits.length}
      />

      <View style={styles.list}>
        {possibleHabits.map((habit) => (
          <Checkbox
            key={habit.id}
            label={habit.title}
            size="large"
            strikeWhenChecked
            checked={completedHabits.includes(habit.id)}
            onChange={() => toggle.mutate({ habitId: habit.id, date })}
          />
        ))}
      </View>

      {toggle.isError && (
        <ErrorMessage>{`Could not save your change: ${toggle.error.message}`}</ErrorMessage>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 24 },
  list: { gap: 8 },
});
