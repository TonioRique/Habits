import { describe, expect, it } from "vitest";
import { buildApp } from "../src/app";

describe("CORS", () => {
  it("allows browsers to send PATCH requests from another origin", async () => {
    const app = buildApp();

    const response = await app.inject({
      method: "OPTIONS",
      url: "/habits/00000000-0000-4000-8000-000000000000/toggle",
      headers: {
        origin: "http://localhost:5173",
        "access-control-request-method": "PATCH",
        "access-control-request-headers": "content-type",
      },
    });

    expect(response.statusCode).toBe(204);
    expect(response.headers["access-control-allow-methods"]).toContain("PATCH");
  });

  it("only allows the configured origins in production", async () => {
    const app = buildApp({ allowedOrigins: ["https://habits.example.com"] });

    const allowed = await app.inject({
      method: "GET",
      url: "/summary",
      headers: { origin: "https://habits.example.com" },
    });
    const blocked = await app.inject({
      method: "GET",
      url: "/summary",
      headers: { origin: "https://other.example.com" },
    });

    expect(allowed.headers["access-control-allow-origin"]).toBe(
      "https://habits.example.com",
    );
    expect(blocked.headers["access-control-allow-origin"]).toBeUndefined();
  });
});
