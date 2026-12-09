import type { DateOnly } from "./date";
import type { DayDetails, NewHabit, SummaryDay, ToggleResult } from "./types";

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export type HabitsApi = ReturnType<typeof createApiClient>;

export function createApiClient(baseUrl: string) {
  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${baseUrl}${path}`, {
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

  return {
    getSummary: () => request<SummaryDay[]>("/summary"),

    getDay: (date: DateOnly) =>
      request<DayDetails>(`/day?date=${encodeURIComponent(date)}`),

    createHabit: (habit: NewHabit) =>
      request<{ id: string }>("/habits", {
        method: "POST",
        body: JSON.stringify(habit),
      }),

    toggleHabit: (id: string, date: DateOnly) =>
      request<ToggleResult>(`/habits/${encodeURIComponent(id)}/toggle`, {
        method: "PATCH",
        body: JSON.stringify({ date }),
      }),
  };
}
