import type { DateOnly } from "./date";

export const API_URL: string =
  import.meta.env.VITE_API_URL ?? "http://localhost:3333";

export type Habit = {
  id: string;
  title: string;
  created_at: string;
};

export type DayDetails = {
  possibleHabits: Habit[];
  completedHabits: string[];
};

export type SummaryDay = {
  date: DateOnly;
  completed: number;
  amount: number;
};

export type NewHabit = {
  title: string;
  weekDays: number[];
  startDate?: DateOnly;
};

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: init?.body
      ? { "Content-Type": "application/json", ...init.headers }
      : init?.headers,
  });

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      body && typeof body === "object" && "message" in body
        ? String(body.message)
        : `Request failed with status ${response.status}`;
    throw new ApiError(response.status, message);
  }

  return body as T;
}

export const api = {
  getSummary: () => request<SummaryDay[]>("/summary"),

  getDay: (date: DateOnly) =>
    request<DayDetails>(`/day?date=${encodeURIComponent(date)}`),

  createHabit: (habit: NewHabit) =>
    request<{ id: string }>("/habits", {
      method: "POST",
      body: JSON.stringify(habit),
    }),

  toggleHabit: (id: string, date: DateOnly) =>
    request<{ date: DateOnly; completed: boolean }>(
      `/habits/${encodeURIComponent(id)}/toggle`,
      { method: "PATCH", body: JSON.stringify({ date }) },
    ),
};
