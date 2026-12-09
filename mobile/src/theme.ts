import type { Level } from "@habits/shared";

export const colors = {
  background: "#09090A",
  surface: "#18181B",
  border: "#27272A",
  text: "#FFFFFF",
  muted: "#A1A1AA",
  accent: "#8B5CF6",
  accentBorder: "#A78BFA",
  success: "#22C55E",
  danger: "#F87171",
};

export const fonts = {
  regular: "Inter_400Regular",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
  extrabold: "Inter_800ExtraBold",
};

export const levelColors: Record<Level, { fill: string; border: string }> = {
  0: { fill: "#18181B", border: "#27272A" },
  1: { fill: "#2E1065", border: "#4C1D95" },
  2: { fill: "#5B21B6", border: "#6D28D9" },
  3: { fill: "#7C3AED", border: "#8B5CF6" },
  4: { fill: "#8B5CF6", border: "#A78BFA" },
};
