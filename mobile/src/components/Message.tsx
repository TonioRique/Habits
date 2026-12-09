import { StyleSheet, Text } from "react-native";
import { colors, fonts } from "@/theme";

export function InfoMessage({ children }: { children: string }) {
  return <Text style={styles.info}>{children}</Text>;
}

export function ErrorMessage({ children }: { children: string }) {
  return (
    <Text role="alert" aria-live="polite" style={styles.error}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  info: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
  error: {
    color: colors.danger,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
});
