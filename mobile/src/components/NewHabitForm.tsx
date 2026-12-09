import {
  hasErrors,
  type HabitFormErrors,
  today,
  toggleWeekDay,
  validateHabitForm,
  WEEK_DAYS,
} from "@habits/shared";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useCreateHabit } from "@/lib/api";
import { colors, fonts } from "@/theme";
import { Checkbox } from "./Checkbox";
import { ErrorMessage } from "./Message";

type NewHabitFormProps = {
  onCreated: () => void;
};

export function NewHabitForm({ onCreated }: NewHabitFormProps) {
  const [title, setTitle] = useState("");
  const [weekDays, setWeekDays] = useState<number[]>([]);
  const [errors, setErrors] = useState<HabitFormErrors>({});
  const createHabit = useCreateHabit();

  function handleSubmit() {
    const nextErrors = validateHabitForm(title, weekDays);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    createHabit.mutate(
      { title: title.trim(), weekDays, startDate: today() },
      { onSuccess: onCreated },
    );
  }

  return (
    <View style={styles.form}>
      <View style={styles.field}>
        <Text style={styles.label}>What is your commitment?</Text>
        <TextInput
          aria-label="What is your commitment?"
          value={title}
          onChangeText={setTitle}
          placeholder="Exercise, sleep well, etc."
          placeholderTextColor={colors.muted}
          maxLength={100}
          returnKeyType="done"
          style={[styles.input, errors.title && styles.inputInvalid]}
        />
        {errors.title && <ErrorMessage>{errors.title}</ErrorMessage>}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>How often?</Text>
        {WEEK_DAYS.map((name, weekDay) => (
          <Checkbox
            key={name}
            label={name}
            checked={weekDays.includes(weekDay)}
            onChange={() => setWeekDays((current) => toggleWeekDay(current, weekDay))}
          />
        ))}
        {errors.weekDays && <ErrorMessage>{errors.weekDays}</ErrorMessage>}
      </View>

      {createHabit.isError && (
        <ErrorMessage>{`Could not create the habit: ${createHabit.error.message}`}</ErrorMessage>
      )}

      <Pressable
        role="button"
        aria-label="Create habit"
        aria-disabled={createHabit.isPending}
        aria-busy={createHabit.isPending}
        disabled={createHabit.isPending}
        onPress={handleSubmit}
        style={({ pressed }) => [
          styles.button,
          (pressed || createHabit.isPending) && styles.buttonPressed,
        ]}
      >
        <Text style={styles.buttonText}>
          {createHabit.isPending ? "Saving…" : "Create habit"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 28 },
  field: { gap: 10 },
  label: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: 16,
  },
  input: {
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    fontFamily: fonts.regular,
    fontSize: 16,
  },
  inputInvalid: { borderColor: colors.danger },
  button: {
    minHeight: 52,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.success,
  },
  buttonPressed: { opacity: 0.7 },
  buttonText: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: 16,
  },
});
