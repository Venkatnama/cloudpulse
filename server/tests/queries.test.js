import { beforeEach, expect, test } from "vitest";
import Incident from "../src/models/Incident.js";
import { api, incident } from "./fixtures.js";

const path = "/api/incidents";

beforeEach(async () => {
  const rows = [
    ["Cache delay", "High", "Open"],
    ["Cache outage", "Low", "Open"],
    ["Cache misses", "High", "Investigating"],
    ["Queue delay", "High", "Open"],
  ];
  await Incident.insertMany(rows.map(([title, severity, status], i) =>
    incident({
      title, severity, status,
      incidentId: "INC-" + i,
      createdAt: new Date(Date.UTC(2025, 0, i + 1)),
    })
  ));
});

async function list(query, ids, total = ids.length) {
  const { body } = await api.get(path).query(query).expect(200);
  expect(body.success).toBe(true);
  expect(body.data.map(row => row.incidentId)).toEqual(ids.map(id => "INC-" + id));
  const { page = 1, limit = 10 } = query;
  expect(body.pagination).toEqual({ total, page, limit, totalPages: Math.ceil(total / limit) });
}

test("search matches partial titles case insensitively and treats regex literally", async () => {
  await list({ search: " CaCh " }, [2, 1, 0]);
  await list({ search: ".*" }, []);
});

test("filter by severity", () => list({ severity: "High" }, [3, 2, 0]));
test("filter by status", () => list({ status: "Open" }, [3, 1, 0]));

test("search, severity and status must all match", () =>
  list({ search: "cache", severity: "High", status: "Open" }, [0]));

test("pages are newest first, disjoint and retain the full total", async () => {
  await list({ page: 1, limit: 2 }, [3, 2], 4);
  await list({ page: 2, limit: 2 }, [1, 0], 4);
  await list({ page: 3, limit: 2 }, [], 4);
});

test("invalid page numbers and limits return 400", async () => {
  for (const query of [{ page: 0 }, { page: -1 }, { page: 1.5 }, { page: "x" },
    { limit: 0 }, { limit: 101 }, { limit: 2.5 }]) {
    const { body } = await api.get(path).query(query).expect(400);
    expect(body).toEqual({ success: false, message: "Invalid pagination parameters" });
  }
});
