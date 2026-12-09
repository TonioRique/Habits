import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { API, server } from "../test/server";
import { ApiError } from "@habits/shared";
import { api } from "./api";

describe("api", () => {
  it("sends JSON and returns the parsed body", async () => {
    let received: unknown;
    server.use(
      http.post(`${API}/habits`, async ({ request }) => {
        expect(request.headers.get("content-type")).toBe("application/json");
        received = await request.json();
        return HttpResponse.json({ id: "abc" }, { status: 201 });
      }),
    );

    const result = await api.createHabit({ title: "Read", weekDays: [1] });

    expect(result).toEqual({ id: "abc" });
    expect(received).toEqual({ title: "Read", weekDays: [1] });
  });

  it("throws an ApiError with the server message", async () => {
    server.use(
      http.patch(`${API}/habits/:id/toggle`, () =>
        HttpResponse.json(
          { message: "Habit is not scheduled for this day" },
          { status: 422 },
        ),
      ),
    );

    const error = await api.toggleHabit("1", "2024-06-24").catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 422,
      message: "Habit is not scheduled for this day",
    });
  });

  it("falls back to a generic message when the body is not JSON", async () => {
    server.use(
      http.get(`${API}/summary`, () => new HttpResponse("oops", { status: 500 })),
    );

    await expect(api.getSummary()).rejects.toThrow("Request failed with status 500");
  });
});
