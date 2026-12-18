import { expect, test } from "vitest";
import { api } from "./fixtures.js";

test("health reports the application, uptime and ISO timestamp", async () => {
  const { body } = await api.get("/api/health").expect(200);
  expect(body).toMatchObject({
    success: true,
    application: "CloudPulse",
    status: "Healthy",
    uptime: expect.any(Number),
  });
  expect(body.uptime).toBeGreaterThanOrEqual(0);
  expect(new Date(body.timestamp).toISOString()).toBe(body.timestamp);
});

test("unknown routes return a JSON 404", async () => {
  const { body } = await api.get("/api/unknown").expect(404);
  expect(body).toEqual({ success: false, message: "Route not found" });
});
