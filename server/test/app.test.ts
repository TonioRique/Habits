import { describe, expect, it } from "vitest";
import { buildApp } from "../src/app";

describe("app", () => {
  it("returns 404 for unknown routes", async () => {
    const app = buildApp();

    const response = await app.inject({ method: "GET", url: "/unknown" });

    expect(response.statusCode).toBe(404);
  });
});
