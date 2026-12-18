import { afterEach, beforeEach, expect, test, vi } from "vitest";
import Incident from "../src/models/Incident.js";
import { api, incident } from "./fixtures.js";

const now = "2026-05-07T12:00:00.000Z";

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(now));
});

afterEach(() => {
  vi.useRealTimers();
});

async function dashboard() {
  const { body } = await api.get("/api/analytics").expect(200);
  expect(body.success).toBe(true);
  expect(body.data.generatedAt).toBe(now);
  return body.data;
}

function trends(counts) {
  return counts.map((count, i) => ({ date: "2026-05-0" + (i + 1), count }));
}

function row(incidentId, time, minutes, fields = {}) {
  const createdAt = new Date(time);
  const resolvedAt = minutes ? new Date(createdAt.getTime() + minutes * 60000) : null;
  const status = resolvedAt ? "Resolved" : fields.status ?? "Open";
  const history = [{ status: "Open", changedAt: createdAt }];
  if (status !== "Open") {
    history.push({ status, changedAt: resolvedAt ?? new Date(createdAt.getTime() + 60000) });
  }
  return incident({
    ...fields, incidentId, createdAt, status, history, resolvedAt,
    resolutionNotes: resolvedAt ? "Fixed" : "",
  });
}

test("dashboard counts active critical incidents, groups by IST day and orders activity", async () => {
  // The first two creations straddle midnight on May 1 in Kolkata.
  const rows = [
    row("A", "2026-04-30T18:29:59Z", 10, { severity: "Critical" }),
    row("B", "2026-04-30T18:30:00Z", null, { severity: "Critical", status: "Investigating" }),
    row("C", "2026-05-06T18:30:00Z", null, { service: "Cache" }),
  ];
  await Incident.insertMany(rows);
  const data = await dashboard();
  expect(data.overview).toMatchObject({
    totalIncidents: 3, openIncidents: 1, investigatingIncidents: 1,
    resolvedIncidents: 1, activeCriticalIncidents: 1,
  });
  expect(data.severityDistribution).toEqual([
    { name: "Critical", count: 2 },
    { name: "High", count: 1 },
    { name: "Medium", count: 0 },
    { name: "Low", count: 0 },
  ]);
  expect(data.serviceDistribution).toEqual([
    { name: "Gateway", count: 2, resolved: 1, active: 1 },
    { name: "Cache", count: 1, resolved: 0, active: 1 },
  ]);
  expect(data.dailyTrends).toEqual(trends([1, 0, 0, 0, 0, 0, 1]));
  expect(data.recentActivity.map(({ incidentId, status, changedAt }) =>
    [incidentId, status, changedAt])).toEqual([
    ["C", "Open", "2026-05-06T18:30:00.000Z"],
    ["A", "Resolved", "2026-04-30T18:39:59.000Z"],
    ["B", "Investigating", "2026-04-30T18:31:00.000Z"],
    ["B", "Open", "2026-04-30T18:30:00.000Z"],
    ["A", "Open", "2026-04-30T18:29:59.000Z"],
  ]);
});

test("two resolutions in 10 and 30 minutes out of three yield 66.67% and 20 minutes", async () => {
  await Incident.insertMany([
    row("A", "2026-05-02T10:00:00Z", 10),
    row("B", "2026-05-03T10:00:00Z", 30),
    row("C", "2026-05-04T10:00:00Z", null),
  ]);
  expect((await dashboard()).overview).toMatchObject({
    totalIncidents: 3, resolvedIncidents: 2, resolutionRate: 66.67, mttrMinutes: 20,
  });
});

test("empty database returns empty lists, zero counts and null MTTR", async () => {
  const { body } = await api.get("/api/incidents").expect(200);
  expect(body).toMatchObject({ success: true, data: [], pagination: { total: 0, totalPages: 0 } });
  expect(await dashboard()).toEqual({
    generatedAt: now,
    overview: {
      totalIncidents: 0, openIncidents: 0, investigatingIncidents: 0,
      resolvedIncidents: 0, activeCriticalIncidents: 0, resolutionRate: 0, mttrMinutes: null,
    },
    serviceDistribution: [],
    severityDistribution: ["Critical", "High", "Medium", "Low"].map(name => ({ name, count: 0 })),
    dailyTrends: trends([0, 0, 0, 0, 0, 0, 0]),
    recentActivity: [],
  });
});
