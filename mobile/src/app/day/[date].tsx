import { type DateOnly, formatLongDate } from "@habits/shared";
import { useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text } from "react-native";
import { DayHabitsList } from "@/components/DayHabitsList";
import { ErrorMessage } from "@/components/Message";
import { colors, fonts } from "@/theme";

function isDateOnly(value: unknown): value is DateOnly {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export default function DayScreen() {
  const { date } = useLocalSearchParams<{ date: string }>();

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {isDateOnly(date) ? (
        <>
          <Text role="heading" style={styles.title}>
            {formatLongDate(date)}
          </Text>
          <DayHabitsList date={date} />
        </>
      ) : (
        <ErrorMessage>This day does not exist.</ErrorMessage>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    padding: 20,
    gap: 24,
  },
  title: {
    color: colors.text,
    fontFamily: fonts.extrabold,
    fontSize: 28,
  },
});
