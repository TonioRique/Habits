import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "@/theme";

type CheckboxProps = {
  label: string;
  checked: boolean;
  onChange: () => void;
  size?: "small" | "large";
  strikeWhenChecked?: boolean;
};

export function Checkbox({
  label,
  checked,
  onChange,
  size = "small",
  strikeWhenChecked = false,
}: CheckboxProps) {
  return (
    <Pressable
      role="checkbox"
      aria-label={label}
      aria-checked={checked}
      onPress={onChange}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={[styles.box, checked && styles.boxChecked]}>
        {checked && <Text style={styles.check}>✓</Text>}
      </View>
      <Text
        style={[
          styles.label,
          size === "large" && styles.labelLarge,
          strikeWhenChecked && checked && styles.labelDone,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 44,
  },
  pressed: { opacity: 0.7 },
  box: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  boxChecked: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  check: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 16,
  },
  label: {
    flexShrink: 1,
    color: colors.text,
    fontFamily: fonts.regular,
    fontSize: 16,
  },
  labelLarge: {
    fontFamily: fonts.semibold,
    fontSize: 18,
  },
  labelDone: {
    color: colors.muted,
    textDecorationLine: "line-through",
  },
});
