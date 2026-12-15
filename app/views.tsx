"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Pin,
  Clock3,
  CalendarDays,
  ChevronDown,
  TriangleAlert,
  Search,
  Code2,
  Database,
  ShieldCheck,
  Server,
  Users,
  FlaskConical,
  Coffee,
  CheckCircle2,
  Workflow,
  Grid2x2,
  LockKeyhole,
  Target,
  Flag,
} from "lucide-react";
import { Select } from "./select";
import { Button } from "./ui";
import { useApp } from "../lib/store";
import {
  claims,
  projects,
  tracks,
  tasks,
  phases,
  skills,
  levels,
  audit,
  statuses,
  statusOf,
  verified,
  progress,
  forecast,
  matches,
} from "../lib/model";
const url = (id: string) => "/roadmap/?task=" + id;
function Title({
  name,
  sub,
  children,
}: {
  name: string;
  sub: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="between title">
      <div>
        <h1>{name}</h1>
        <p className={name === "Overview" ? "lead" : undefined}>{sub}</p>
      </div>
      {children}
    </div>
  );
}
function Bar({ value }: { value: number }) {
  return (
    <div
      className="bar"
      role="progressbar"
      aria-label="Completion"
      aria-valuenow={value}
    >
      <div style={{ width: value + "%" }} />
    </div>
  );
}
function Metrics({ items }: { items: [string, string][] }) {
  return (
    <section
      className={items.length === 3 ? "metrics panel three" : "metrics panel"}
    >
      {items.map(([label, value]) => (
        <div key={label}>
          <small>{label}</small>
          <strong>{value}</strong>
        </div>
      ))}
    </section>
  );
}
function Links({ ids }: { ids: string[] }) {
  const { s } = useApp();
  return (
    <div>
      {ids.map((id) => (
        <Link href={url(id)} key={id} className="tasklink row">
          {statusOf(s, id) === "Done" ? (
            <CheckCircle2 aria-label="Done" />
          ) : null}
          <small>{id}</small>
          {tasks.find((t) => t.id === id)?.name}
          <ArrowUpRight />
        </Link>
      ))}
    </div>
  );
}
function Mountain() {
  return (
    <svg className="mountain" viewBox="0 0 360 230" aria-hidden>
      {Array.from({ length: 32 }, (_, i) => (
        <path
          key={i}
          d={`M0 ${220 + i * 3} Q70 ${205 - i} 110 ${162 + i * 3} T190 ${115 + i * 4} L245 ${57 + i * 5} Q272 ${76 + i * 4} 294 ${109 + i * 3} T370 ${127 + i * 3}`}
          stroke="currentColor"
          fill="none"
          opacity=".18"
        />
      ))}
      <path
        d="M96 230 Q240 195 185 167 T220 120 T245 57"
        fill="none"
        stroke="var(--red)"
        strokeDasharray="4 5"
        strokeWidth="2"
      />
      <path
        d="M245 57V23l27 9-27 10"
        stroke="var(--red)"
        fill="var(--red)"
        strokeWidth="2"
      />
      <circle cx="245" cy="57" r="5" fill="var(--red)" />
    </svg>
  );
}
export function Overview() {
  const { s, save } = useApp(),
    { done, hours, percent, left } = progress(s),
    { next, weeks, pace, queue } = forecast(s);
  const blocked = left.filter((t) => statusOf(s, t.id) === "Blocked");
  return (
    <>
      <Title
        name="Overview"
        sub="Your path from frontend specialist to React + Java full-stack engineer."
      >
        <span className="chip">
          <CalendarDays />
          Target · November 2027
        </span>
      </Title>
      <div className="split">
        <section className="panel hero">
          <Mountain />
          <div className="stack relative">
            <div className="row eyebrow">
              <Flag />
              {s.pin && next?.id === s.pin ? "Pinned task" : "Next action"}
            </div>
            {next ? (
              <>
                <div>
                  <small>
                    {next.id}　/　{phases[+next.phase - 1].name}　·　
                    {next.hours}h
                  </small>
                  <h2>{next.name}</h2>
                  <p>{next.action}</p>
                  {statusOf(s, next.id) === "Blocked" && (
                    <p className="warning">
                      Blocked · {s.work[next.id].note || "Review the blocker"}
                    </p>
                  )}
                </div>
                <div className="row flex-wrap">
                  <Button asChild variant="primary">
                    <Link href={url(next.id)}>
                      Open task <ArrowRight />
                    </Link>
                  </Button>
                  <Select
                    label="Change focus"
                    action={
                      <>
                        <Pin />
                        Change focus
                      </>
                    }
                    value={s.pin || "Automatic"}
                    options={[
                      "Automatic",
                      ...left.map((t) => ({
                        value: t.id,
                        text: t.id + " " + t.name,
                      })),
                    ]}
                    set={(id) => save({ pin: id === "Automatic" ? null : id })}
                  />
                </div>
              </>
            ) : (
              <Link href="/evidence/">
                Roadmap complete · Review evidence →
              </Link>
            )}
          </div>
        </section>
        <section className="panel stack">
          <div className="row">
            <Clock3 />
            Weekly capacity
          </div>
          <div>
            <strong>
              {s.capacity} <small>hours / week</small>
            </strong>
            <input
              aria-label="Weekly capacity"
              type="range"
              min="4"
              max="24"
              value={s.capacity}
              onChange={(e) => save({ capacity: +e.target.value })}
            />
            <div className="between">
              <small>4h</small>
              <small>24h</small>
            </div>
          </div>
          {hours > 0 && (!pace || pace > s.capacity) ? (
            <div className="warning">
              <TriangleAlert />
              {pace
                ? "Aim for " +
                  Math.ceil(pace * 10) / 10 +
                  " h/week to reach November 2027."
                : "Target date reached. Review priorities."}
            </div>
          ) : (
            <p>{hours ? "On pace for November 2027" : "Study plan complete"}</p>
          )}
        </section>
      </div>
      <Metrics
        items={[
          [`Tasks completed · ${percent}%`, done + " / 39"],
          [
            "Verified claims",
            claims.filter((c) => verified(s, c.id)).length + " / 15",
          ],
          ["Remaining effort", hours + "h"],
          ["Estimated weeks", String(weeks)],
        ]}
      />
      <small>
        Estimates exclude workplace delivery and waiting time. Tasks track
        activity. Skills are self-assessed and claims require evidence.
      </small>
      <div className="split section">
        <section className="panel">
          <h3>Engineering tracks</h3>
          {tracks.map((track, i) => {
            const Icon = [
                Code2,
                Coffee,
                Database,
                ShieldCheck,
                FlaskConical,
                Server,
                Users,
              ][i],
              p = progress(
                s,
                tasks.filter((t) => t.track === track),
              );
            return (
              <div className="track" key={track}>
                <span className="row">
                  <Icon />
                  {track}
                </span>
                <Bar value={p.percent} />
                <small>
                  {p.done} / {p.total}
                </small>
              </div>
            );
          })}
        </section>
        <section className="panel">
          <h3>Up next</h3>
          <Links
            ids={queue
              .filter((t) => t !== next && t.id !== "T06")
              .slice(0, 3)
              .map((t) => t.id)}
          />
          {left.some((t) => t.id === "T06") && (
            <>
              <h4>Early workplace priority</h4>
              <Links ids={["T06"]} />
            </>
          )}
          {blocked.length > 0 && (
            <>
              <h4>Blocked work</h4>
              <Links ids={blocked.map((t) => t.id)} />
            </>
          )}
          {!left.length && "All tasks complete"}
        </section>
      </div>
      <h2 className="section">Roadmap</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {phases.map((f) => {
          const p = progress(
            s,
            tasks.filter((t) => t.phase === f.id),
          );
          return (
            <Link
              key={f.id}
              href={"/roadmap/?phase=" + f.id}
              className="panel stack"
            >
              <small>
                0{f.id}　·　{f.date}
              </small>
              <h3>{f.name}</h3>
              <Bar value={p.percent} />
              <small>
                {p.done} / {p.total} tasks · {p.hours}h left
              </small>
            </Link>
          );
        })}
      </div>
    </>
  );
}
function Editor({ id }: { id: string }) {
  const { s, save } = useApp(),
    claim = id.startsWith("C"),
    key = claim ? "evidence" : "work",
    options = claim ? audit : statuses;
  const { note, status } = s[key][id] || { note: "", status: options[0] };
  function update(value: string, text: string) {
    if (
      !claim &&
      value === "Done" &&
      value !== status &&
      !confirm("Have you met the full definition of done?")
    )
      return;
    save({
      [key]: { ...s[key], [id]: { note: text, status: value } },
      pin: id === s.pin && value === "Done" ? null : s.pin,
    });
  }
  return (
    <div className="stack">
      <div className="row flex-wrap">
        <Select
          label={id + " status"}
          value={status}
          options={options}
          set={(v) => update(v, note)}
        />
        {!claim && status !== "Done" && (
          <Button onClick={() => save({ pin: s.pin === id ? null : id })}>
            <Pin />
            {s.pin === id ? "Unpin" : "Pin next"}
          </Button>
        )}
      </div>
      <label>
        {claim ? "Evidence notes" : "Task notes"}
        <textarea
          value={note}
          rows={4}
          onChange={(e) => update(status, e.target.value)}
          placeholder={
            claim
              ? "Actual outcome, source, date, scope, personal contribution, caveats and permission to share"
              : "Artifacts, results or blockers"
          }
        />
      </label>
      {claim && status === "Verified" && !note.trim() && (
        <p className="warning">
          Missing evidence. This claim is excluded from verified totals.
        </p>
      )}
    </div>
  );
}
export function Roadmap() {
  const { s } = useApp(),
    p = progress(s);
  const [q, search] = useState(""),
    [phase, setPhase] = useState("All phases"),
    [track, setTrack] = useState("All tracks"),
    [status, setStatus] = useState("All statuses"),
    [focus, expand] = useState("");
  function clear() {
    search("");
    setPhase("All phases");
    setTrack("All tracks");
    setStatus("All statuses");
  }
  useEffect(() => {
    function reveal() {
      const params = new URLSearchParams(location.search),
        id = params.get("task"),
        f = params.get("phase");
      clear();
      expand(id || "");
      requestAnimationFrame(() => {
        const node = document.getElementById(id || "phase" + f);
        if (node) {
          node.closest("details")?.setAttribute("open", "");
          node.parentElement?.closest("details")?.setAttribute("open", "");
          node.scrollIntoView();
        }
      });
    }
    reveal();
    window.addEventListener("popstate", reveal);
    return () => window.removeEventListener("popstate", reveal);
  }, []);
  const filtered = tasks.filter(
    (t) =>
      matches(t, q) &&
      (phase === "All phases" || phases[+t.phase - 1].name === phase) &&
      (track === "All tracks" || track === t.track) &&
      (status === "All statuses" ||
        status === statusOf(s, t.id) ||
        focus === t.id),
  );
  return (
    <>
      <Title
        name="Roadmap"
        sub="Six phases of engineering practice and workplace ownership."
      >
        <span className="progress-total">
          {p.done} / 39 done · {p.hours}h left
        </span>
      </Title>
      <div className="row filters" onChangeCapture={() => expand("")}>
        <label className="row">
          <Search />
          <input
            type="search"
            placeholder="Search tasks…"
            aria-label="Search tasks"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <Select
          label="Phase"
          options={["All phases", ...phases.map((f) => f.name)]}
          value={phase}
          set={(v) => {
            expand("");
            setPhase(v);
          }}
        />
        <Select
          label="Track"
          options={["All tracks", ...tracks]}
          value={track}
          set={(v) => {
            expand("");
            setTrack(v);
          }}
        />
        <Select
          label="Status"
          options={["All statuses", ...statuses]}
          value={status}
          set={(v) => {
            expand("");
            setStatus(v);
          }}
        />
        <Button
          variant="ghost"
          onClick={() => {
            clear();
            expand("");
          }}
        >
          Clear filters
        </Button>
      </div>
      {!filtered.length && (
        <p className="panel">No tasks match these filters.</p>
      )}
      {phases.map((f) => {
        const rows = filtered.filter((t) => t.phase === f.id),
          all = tasks.filter((t) => t.phase === f.id),
          m = progress(s, all);
        return rows.length ? (
          <details
            open
            key={f.id}
            id={"phase" + f.id}
            className="panel groupbox"
          >
            <summary>
              <span className="number">0{f.id}</span>
              <div className="grow">
                <h2 className="minor">{f.name}</h2>
                <small>{f.date}</small>
              </div>
              <div>
                <small>
                  {m.done}/{m.total} done · {m.hours}h left
                </small>
                <Bar value={m.percent} />
              </div>
              <ChevronDown />
            </summary>
            <p>
              {f.goal} {all.reduce((a, t) => a + t.hours, 0)}h planned
            </p>
            {rows.map((t) => (
              <details
                key={t.id}
                id={t.id}
                open={focus === t.id}
                onToggle={(e) => {
                  if (e.currentTarget.open) expand(t.id);
                  else expand((v) => (v === t.id ? "" : v));
                }}
              >
                <summary>
                  <small>{t.id}</small>
                  <b className="grow">
                    {t.name}
                    {s.pin === t.id && <Pin className="inline ml-2" />}
                  </b>
                  <small>
                    {t.track} · {t.hours}h
                  </small>
                  <span className="chip">{statusOf(s, t.id)}</span>
                  <ChevronDown />
                </summary>
                <div className="detail">
                  <div>
                    <small>{t.type}</small>
                    <h4>Action</h4>
                    <p>{t.action}</p>
                    <h4>Definition of done</h4>
                    <p>{t.criteria}</p>
                    {[...projects, ...claims]
                      .filter((c) => c.ids.includes(t.id))
                      .map((c) => (
                        <Link
                          className="tasklink"
                          key={
                            "id" in c ? "claim:" + c.id : "project:" + c.name
                          }
                          href={
                            "id" in c
                              ? "/evidence/#" + c.id
                              : "/projects/#" + c.name
                          }
                        >
                          {"id" in c ? "Evidence" : "Project"} · {c.name} ↗
                        </Link>
                      ))}
                  </div>
                  <Editor id={t.id} />
                </div>
              </details>
            ))}
          </details>
        ) : null;
      })}
    </>
  );
}
export function Skills() {
  const { s, save } = useApp(),
    count = (n: number) =>
      Object.values(s.scores).filter((x) => x >= n).length + " / 37";
  return (
    <>
      <Title
        name="Skills"
        sub="Assess each skill independently of your task progress."
      />
      <Metrics
        items={[
          ["Assessed", count(1)],
          ["Independent or above", count(3)],
          ["Demonstrated", count(4)],
        ]}
      />
      <details className="panel groupbox">
        <summary className="minor">
          Proficiency rubric
          <ChevronDown />
        </summary>
        {levels.map((l, i) => (
          <p key={l}>
            {i} · {l} —{" "}
            {
              [
                "Not evaluated",
                "Building foundations",
                "Deliver with guidance",
                "Implement and explain independently",
                "Supporting artifacts available. Self-assessment only.",
              ][i]
            }
          </p>
        ))}
      </details>
      {tracks.map((track) => {
        const list = skills.filter((k) => k.track === track);
        return (
          <section className="panel groupbox" key={track}>
            <div className="between">
              <h2 className="minor">{track}</h2>
              <small>
                {list.filter((k) => s.scores[k.id]).length}/{list.length}{" "}
                assessed · {list.filter((k) => s.scores[k.id] === 4).length}{" "}
                demonstrated
              </small>
            </div>
            {list.map((k) => {
              const value = s.scores[k.id] || 0;
              return (
                <div key={k.id} className="skill row" data-assessed={value > 0}>
                  <b className="grow">{k.name}</b>
                  <div className="steps" aria-hidden>
                    {[1, 2, 3, 4].map((i) => (
                      <i className={i <= value ? "filled" : ""} key={i} />
                    ))}
                  </div>
                  <Select
                    label={k.name}
                    options={levels}
                    value={levels[value]}
                    set={(v) =>
                      save({
                        scores: { ...s.scores, [k.id]: levels.indexOf(v) },
                      })
                    }
                  />
                </div>
              );
            })}
          </section>
        );
      })}
    </>
  );
}
export function Projects() {
  const { s } = useApp();
  useEffect(() => {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);
  return (
    <>
      <Title
        name="Projects"
        sub="Three portfolio builds, from architecture to measured results."
      />
      <div className="row flex-wrap">
        {projects.map((p) => (
          <Button asChild key={p.name}>
            <a href={"#" + p.name}>{p.name}</a>
          </Button>
        ))}
      </div>
      {projects.map((p, i) => {
        const m = progress(
            s,
            tasks.filter((t) => p.ids.includes(t.id)),
          ),
          Icon = [Workflow, Grid2x2, LockKeyhole][i];
        return (
          <section className="panel project" key={p.name} id={p.name}>
            <div className="between">
              <div>
                <h2 className="row">
                  <Icon />
                  {p.name}
                </h2>
                <p>{p.goal}</p>
              </div>
              <div className="progress-total">
                {m.done} / {m.total} milestones
                <Bar value={m.percent} />
              </div>
            </div>
            <ol className="flow" aria-label="Architecture flow">
              {p.flow.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ol>
            <div className="detail">
              <div>
                <h3>Acceptance targets</h3>
                {p.targets.map((t) => (
                  <p key={t} className="row">
                    <Target />
                    {t}
                  </p>
                ))}
                <h4>Technology stack</h4>
                <p>{p.stack}</p>
                <h4>Deliverables</h4>
                <p>
                  Repository, setup, CI tests, design decisions, diagrams,
                  benchmark method, measured results and limitations.
                </p>
                <Link className="tasklink" href={"/evidence/#C" + (13 + i)}>
                  Record results in evidence ↗
                </Link>
              </div>
              <div>
                <h3>Implementation milestones</h3>
                <Links ids={p.ids} />
                <small>
                  {p.ids
                    .filter((id) => statusOf(s, id) === "Done")
                    .join(", ") || "No milestones"}{" "}
                  completed
                </small>
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
export function Evidence() {
  const { s } = useApp(),
    [filter, set] = useState("All");
  useEffect(() => {
    function show() {
      const el = document.getElementById(location.hash.slice(1));
      if (el) {
        el.setAttribute("open", "");
        el.scrollIntoView();
      }
    }
    show();
    window.addEventListener("hashchange", show);
    return () => window.removeEventListener("hashchange", show);
  }, []);
  const list = claims.filter(
    (c) =>
      filter === "All" ||
      filter === c.type ||
      filter === (verified(s, c.id) ? "Verified" : "Unverified"),
  );
  return (
    <>
      <Title
        name="Resume evidence"
        sub="Compare aspirational targets with outcomes you can substantiate."
      />
      <Metrics
        items={["All", "Workplace", "Portfolio"].map((t) => {
          const a = claims.filter((c) => t === "All" || c.type === t);
          return [
            t === "All" ? "User-verified claims" : t,
            a.filter((c) => verified(s, c.id)).length + " / " + a.length,
          ];
        })}
      />
      <p className="notice">
        Use sanitized references only. Local practice cannot verify workplace
        impact, employment history, promotions, incident counts or independent
        audits. Replace or omit unsupported claims.
      </p>
      <div className="row flex-wrap my-6 claim-filters">
        {["All", "Workplace", "Portfolio", "Unverified", "Verified"].map(
          (t) => (
            <Button
              key={t}
              variant="ghost"
              aria-pressed={filter === t}
              onClick={() => set(t)}
            >
              {t}
            </Button>
          ),
        )}
      </div>
      <section className="panel groupbox claims">
        {!list.length && <p>No matching claims.</p>}
        {list.map((c) => (
          <details key={c.id} id={c.id}>
            <summary>
              <small>{c.id}</small>
              <b className="grow">{c.name}</b>
              <small>{c.type}</small>
              <span className="chip">
                {verified(s, c.id) ? (
                  <>
                    <CheckCircle2 />
                    Verified
                  </>
                ) : s.evidence[c.id]?.status === "Verified" ? (
                  "Missing evidence"
                ) : (
                  s.evidence[c.id]?.status || "Unverified"
                )}
              </span>
              <ChevronDown />
            </summary>
            <div className="detail">
              <div>
                <h3>Aspirational target</h3>
                <p>{c.target}</p>
                <h4>Evidence path</h4>
                <p>{c.path}</p>
                <Links ids={c.ids} />
              </div>
              <Editor id={c.id} />
            </div>
          </details>
        ))}
      </section>
    </>
  );
}
