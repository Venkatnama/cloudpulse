import request from "supertest";
import app from "../src/app.js";

export const api = request(app);

export function incident(overrides = {}) {
  return {
    title: "Gateway timeout",
    description: "Requests time out after ten seconds.",
    service: "Gateway",
    severity: "High",
    ...overrides,
  };
}
