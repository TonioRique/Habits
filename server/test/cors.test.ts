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
});
