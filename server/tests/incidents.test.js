import { expect, test } from "vitest";
import Incident from "../src/models/Incident.js";
import { api, incident } from "./fixtures.js";

const path = "/api/incidents";
const resolution = { status: "Resolved", resolutionNotes: "Restarted gateway" };

async function stored(id) {
  return JSON.parse(JSON.stringify(await Incident.findById(id).lean()));
}

async function create(fields = {}) {
  const { body } = await api.post(path).send(incident(fields)).expect(201);
  expect(body.success).toBe(true);
  expect(await stored(body.data._id)).toEqual(body.data);
  return body.data;
}

async function update(id, changes) {
  const { body } = await api.patch(path + "/" + id).send(changes).expect(200);
  expect(body.success).toBe(true);
  expect(body.data).toMatchObject({ _id: id, ...changes });
  expect(await stored(id)).toEqual(body.data);
  return body.data;
}

test("create generates an incident ID and applies defaults", async () => {
  const item = await create({ severity: undefined });
  expect(item).toMatchObject({
    ...incident({ severity: "Medium" }),
    incidentId: expect.stringMatching(/^INC-[A-F0-9]{8}$/),
    assignedTo: "Unassigned",
    status: "Open",
    resolvedAt: null,
    resolutionNotes: "",
    history: [{ status: "Open", changedAt: expect.any(String) }],
  });
});

async function rejectCreate(fields, field) {
  const { body } = await api.post(path).send(incident(fields)).expect(400);
  expect(body).toMatchObject({ success: false, message: "Validation failed", errors: [{ field }] });
  expect(await Incident.countDocuments()).toBe(0);
}

test("required fields cannot be missing or blank", async () => {
  for (const field of ["title", "description", "service"]) {
    await rejectCreate({ [field]: undefined }, field);
    await rejectCreate({ [field]: "  " }, field);
  }
});

test("reject invalid severity", () => rejectCreate({ severity: "Urgent" }, "severity"));
test("reject unexpected fields", () => rejectCreate({ extra: true }, "body"));

test("list returns all incidents", async () => {
  const first = await create();
  const second = await create({ title: "Queue stalled" });
  const { body } = await api.get(path).expect(200);
  expect(body.success).toBe(true);
  expect(body.data).toHaveLength(2);
  expect(body.data).toEqual(expect.arrayContaining([first, second]));
});

test("retrieve one incident by ObjectId", async () => {
  const item = await create();
  const { body } = await api.get(path + "/" + item._id).expect(200);
  expect(body).toEqual({ success: true, data: item });
});

test.each([
  ["malformed", "bad-id", 400, "Invalid incident ID"],
  ["nonexistent", "0123456789abcdef01234567", 404, "Incident not found"],
])("%s ID on read, update and delete", async (_, id, status, message) => {
  const item = await create();
  const url = path + "/" + id;
  for (const req of [api.get(url), api.patch(url).send({ title: "Edited title" }), api.delete(url)]) {
    const { body } = await req.expect(status);
    expect(body).toEqual({ success: false, message });
  }
  expect(await stored(item._id)).toEqual(item);
});

test("editing fields preserves identity and history", async () => {
  const item = await create();
  const edited = await update(item._id, { title: "Slow gateway", assignedTo: "Sam" });
  expect(edited.incidentId).toBe(item.incidentId);
  expect(edited.history).toEqual(item.history);
});

test("investigating adds a transition without resolving", async () => {
  const item = await update((await create())._id, { status: "Investigating" });
  expect(item.history.map(h => h.status)).toEqual(["Open", "Investigating"]);
  expect(item.resolvedAt).toBeNull();
});

test("resolve with notes", async () => {
  const item = await update((await create())._id, resolution);
  expect(item.history.at(-1).status).toBe("Resolved");
});

test("missing or blank resolution notes leave the incident unchanged", async () => {
  const item = await create();
  for (const resolutionNotes of [undefined, "  "]) {
    const { body } = await api.patch(path + "/" + item._id)
      .send({ status: "Resolved", resolutionNotes }).expect(400);
    expect(body).toMatchObject({ success: false, errors: [{ field: "resolutionNotes" }] });
    expect(await stored(item._id)).toEqual(item);
  }
});

test("resolution time is generated at the transition", async () => {
  const { _id } = await create();
  const start = Date.now();
  const item = await update(_id, resolution);
  expect(Date.parse(item.resolvedAt)).toBeGreaterThanOrEqual(start);
  expect(Date.parse(item.resolvedAt)).toBeLessThanOrEqual(Date.now());
  expect(item.resolvedAt).toBe(item.history.at(-1).changedAt);
});

test("history records only actual changes in chronological order", async () => {
  const { _id } = await create();
  await update(_id, { status: "Investigating" });
  await update(_id, { status: "Investigating" });
  const { history } = await update(_id, resolution);
  expect(history.map(h => h.status)).toEqual(["Open", "Investigating", "Resolved"]);
  for (let i = 1; i < history.length; i++) {
    expect(Date.parse(history[i].changedAt)).toBeGreaterThanOrEqual(Date.parse(history[i - 1].changedAt));
  }
});

async function reopen() {
  const { _id } = await create();
  const resolved = await update(_id, resolution);
  expect(resolved.resolvedAt).toBeTruthy();
  return update(_id, { status: "Open" });
}

test("reopening preserves the previous resolution in history", async () => {
  expect((await reopen()).history.map(h => h.status)).toEqual(["Open", "Resolved", "Open"]);
});

test("reopening resets the resolution timestamp", async () => {
  expect((await reopen()).resolvedAt).toBeNull();
});

test("delete removes the stored incident", async () => {
  const { _id } = await create();
  const { body } = await api.delete(path + "/" + _id).expect(200);
  expect(body.success).toBe(true);
  expect(await stored(_id)).toBeNull();
});

test("deleted incident returns 404 on subsequent lookup", async () => {
  const url = path + "/" + (await create())._id;
  await api.delete(url).expect(200);
  const { body } = await api.get(url).expect(404);
  expect(body).toEqual({ success: false, message: "Incident not found" });
});
