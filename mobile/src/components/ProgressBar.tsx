import { StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "@/theme";

type ProgressBarProps = {
  label: string;
  completed: number;
  amount: number;
};

export function ProgressBar({ label, completed, amount }: ProgressBarProps) {
  const percent = amount > 0 ? Math.round((completed / amount) * 100) : 0;

  return (
    <View style={styles.container}>
      <Text style={styles.caption}>
        {completed} of {amount} completed
      </Text>
      <View
        accessible
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={amount}
        aria-valuenow={completed}
        style={styles.track}
      >
        <View style={[styles.fill, { width: `${percent}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  caption: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 14,
  },
  track: {
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.border,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 6,
    backgroundColor: colors.accent,
  },
});
