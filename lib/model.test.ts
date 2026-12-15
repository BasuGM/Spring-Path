import { it, expect } from "vitest";
import {
  initial,
  progress,
  forecast,
  claims,
  projects,
  skills,
  tasks,
  phases,
  verified,
  matches,
  schema,
} from "./model";
it("preserves the curriculum and links", () => {
  for (const [list, n] of [
    [tasks, 39],
    [skills, 37],
    [claims, 15],
    [phases, 6],
  ] as const)
    expect(new Set(list.map((x) => x.id)).size).toBe(n);
  expect(
    phases.map(
      (f) =>
        progress(
          initial,
          tasks.filter((t) => t.phase === f.id),
        ).hours,
    ),
  ).toEqual([97, 124, 144, 114, 40, 94]);
  expect(projects.map((p) => p.ids.length)).toEqual([9, 5, 5]);
  expect(claims.flatMap((c) => c.ids)).toHaveLength(54);
  for (const c of [...claims, ...projects])
    for (const id of c.ids) expect(tasks.some((t) => t.id === id)).toBe(true);
  expect(tasks.every((t) => t.action && t.criteria && t.type)).toBe(true);
});
it("forecasts honest capacity", () => {
  expect(progress(initial).hours).toBe(613);
  expect(
    [4, 10, 13, 24].map((capacity) => forecast({ ...initial, capacity }).weeks),
  ).toEqual([154, 62, 48, 26]);
  expect(forecast(initial, new Date(2026, 11, 15)).pace).toBe(12.26);
  expect(forecast(initial, new Date(2028, 0, 1)).pace).toBeNull();
  expect(
    forecast({
      ...initial,
      work: Object.fromEntries(
        tasks.map((t) => [t.id, { status: "Done" as const, note: "" }]),
      ),
    }).weeks,
  ).toBe(0);
});
it("prioritizes active work and pins", () => {
  const s = schema.parse({
    ...initial,
    work: {
      T01: { status: "Blocked", note: "" },
      T04: { status: "In progress", note: "" },
    },
  });
  expect(forecast(s).next.id).toBe("T04");
  expect(forecast({ ...s, pin: "T08" }).next.id).toBe("T08");
  expect(tasks.filter((t) => matches(t, "t09"))).toHaveLength(1);
});
it("requires supporting notes", () => {
  for (const note of ["  ", "proof"])
    expect(
      verified(
        { ...initial, evidence: { C01: { status: "Verified", note } } },
        "C01",
      ),
    ).toBe(!!note.trim());
});
it("rejects invalid imports", () => {
  for (const patch of [
    { version: 2 },
    { capacity: 25 },
    { scores: { X: 0 } },
    { scores: { S01: 5 } },
    { work: { T99: { status: "Done", note: "" } } },
  ])
    expect(schema.safeParse({ ...initial, ...patch }).success).toBe(false);
});
