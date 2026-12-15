import { z } from "zod";
import data from "./content.json";
export const { tasks, phases, skills, claims, projects } = data;
export const tracks = [...new Set(skills.map((s) => s.track))];
export const statuses = [
  "Not started",
  "In progress",
  "Blocked",
  "Done",
] as const;
export const audit = [
  "Unverified",
  "Practiced locally",
  "Evidence collected",
  "Verified",
  "Replace / omit",
] as const;
export const levels = [
  "Unassessed",
  "Learning",
  "Can implement with help",
  "Independent",
  "Demonstrated with evidence",
];
const keyOf = (list: { id: string }[]) =>
  z.string().refine((id) => list.some((x) => x.id === id));
export const schema = z.strictObject({
  version: z.literal(1),
  theme: z.enum(["System", "Light", "Dark"]),
  capacity: z.number().int().min(4).max(24),
  pin: keyOf(tasks).nullable(),
  work: z.record(
    keyOf(tasks),
    z.strictObject({ status: z.enum(statuses), note: z.string() }),
  ),
  evidence: z.record(
    keyOf(claims),
    z.strictObject({ status: z.enum(audit), note: z.string() }),
  ),
  scores: z.record(keyOf(skills), z.number().int().min(0).max(4)),
});
export type State = z.infer<typeof schema>;
export const initial: State = {
  version: 1,
  theme: "System",
  capacity: 10,
  pin: null,
  work: {},
  scores: {},
  evidence: {},
};
export const verified = (s: State, id: string) =>
  s.evidence[id]?.status === "Verified" && !!s.evidence[id].note.trim();
export const statusOf = (s: State, id: string) =>
  s.work[id]?.status || statuses[0];
export const matches = (t: (typeof tasks)[number], q: string) =>
  [t.id, t.name, t.track, t.action, t.criteria]
    .join(" ")
    .toLowerCase()
    .includes(q.trim().toLowerCase());
export function progress(s: State, list = tasks) {
  const left = list.filter((t) => statusOf(s, t.id) !== "Done"),
    done = list.length - left.length;
  return {
    done,
    total: list.length,
    percent: Math.round((100 * done) / (list.length || 1)),
    hours: left.reduce((a, t) => a + t.hours, 0),
    left,
  };
}
export function forecast(s: State, date = new Date()) {
  const { left, hours } = progress(s);
  const days = Math.max(
    0,
    (Date.UTC(2027, 10, 30) -
      Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())) /
      86400000,
  );
  const queue = left
    .filter((t) => statusOf(s, t.id) !== "Blocked")
    .sort(
      (a, b) =>
        Number(statusOf(s, b.id) === "In progress") -
        Number(statusOf(s, a.id) === "In progress"),
    );
  return {
    weeks: Math.ceil(hours / s.capacity),
    pace: days ? (hours * 7) / days : null,
    next: left.find((t) => t.id === s.pin) || queue[0] || left[0],
    queue,
  };
}
