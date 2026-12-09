import { createApiClient, createHabitHooks } from "@habits/shared";
import Constants from "expo-constants";

function defaultApiUrl(): string {
  const host = Constants.expoConfig?.hostUri?.split(":")[0] ?? "localhost";
  return `http://${host}:3333`;
}

export const API_URL: string = process.env.EXPO_PUBLIC_API_URL ?? defaultApiUrl();

export const api = createApiClient(API_URL);

export const { useSummary, useDay, useCreateHabit, useToggleHabit } =
  createHabitHooks(api);
