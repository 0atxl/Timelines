import { useEffect, useState } from "react";
import type { Roadmap } from "../../src/roadmap";

export type Change = (mutate: (draft: Roadmap) => void) => void;
type Props = { plan: Roadmap; editing: boolean; change?: Change };
type Row = Props & { index: number };

function Field({
  name,
  value,
  max,
  save,
}: {
  name: string;
  value?: string;
  max: number;
  save: (value: string) => void;
}) {
  return (
    <textarea
      key={value}
      className="practiceField"
      aria-label={name}
      placeholder={name}
      defaultValue={value}
      maxLength={max}
      rows={1}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.currentTarget.value = value ?? "";
          e.currentTarget.blur();
        }
      }}
      onBlur={(e) => {
        const next = e.currentTarget.value.trim();
        if (next !== (value ?? "")) save(next);
        e.currentTarget.value = value ?? "";
      }}
    />
  );
}
export function Minutes({
  value,
  name,
  save,
}: {
  value?: number;
  name: string;
  save: (v?: number) => void;
}) {
  return (
    <label className="minutes">
      {name}
      <input
        key={value}
        type="number"
        min="1"
        max="240"
        step="1"
        aria-label={name}
        defaultValue={value}
        placeholder="—"
        onBlur={(e) => {
          const n = e.currentTarget;
          if (n.validity.valid) {
            const v = n.value ? Number(n.value) : undefined;
            if (v !== value) save(v);
          }
          n.value = value?.toString() ?? "";
        }}
      />{" "}
      min
    </label>
  );
}
function timeLeft(date: string) {
  const now = new Date();
  const days =
    (Date.parse(date) -
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) /
    86400000;
  return days === 0
    ? "Today"
    : days === 1
      ? "1 day left"
      : days > 0
        ? days + " days left"
        : "Target passed";
}
export function Deadline({ plan, editing, change }: Props) {
  const date = plan.eventDate;
  const [day, setDay] = useState(() => (date ? timeLeft(date) : ""));
  useEffect(() => {
    if (!date) return;
    const refresh = () => setDay(timeLeft(date));
    refresh();
    const timer = setInterval(refresh, 60000);
    return () => clearInterval(timer);
  }, [date]);
  if (!date && !editing) return null;
  return (
    <div className="deadline">
      {date && (
        <>
          <strong data-deadline={date}>{day}</strong>
          <time dateTime={date}>
            {new Date(date + "T12:00:00").toLocaleDateString("en", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </time>
        </>
      )}
      {editing && (
        <label>
          Target date{" "}
          <input
            type="date"
            value={date ?? ""}
            onChange={(e) => {
              const value = e.target.value;
              change?.((p) => {
                p.eventDate = value || undefined;
              });
            }}
          />
        </label>
      )}
    </div>
  );
}

export function Subjects({ plan }: Props) {
  const topics = plan.steps.flatMap((s) => s.tasks);
  const names = [...new Set(topics.map((t) => t.subject || "General"))];
  return (
    <section className="practice">
      <h2>By subject</h2>
      <div className="subjects">
        {names.map((name) => {
          const group = topics.filter((t) => (t.subject || "General") === name);
          const ratings = group.flatMap((t) =>
            t.confidence ? [t.confidence] : [],
          );
          const avg =
            ratings.reduce((a, b) => a + b, 0) / (ratings.length || 1);
          return (
            <div key={name} data-subject={name}>
              <strong>{name}</strong>
              <progress max={5} value={avg} aria-label={name + " confidence"} />
              <small>
                {ratings.length ? avg.toFixed(1) + " / 5" : "Unrated"} ·{" "}
                {ratings.length} of {group.length} rated
              </small>
            </div>
          );
        })}
      </div>
      <h2>Study schedule</h2>
      <div className="hint">
        Rate each topic from 1 to 5. Select your rating again to clear it.
      </div>
    </section>
  );
}

export function Confidence({
  plan,
  index,
  taskIndex,
  editing,
  change,
}: Row & { taskIndex: number }) {
  const topic = plan.steps[index].tasks[taskIndex];
  return (
    <div className="confidence" data-topic={topic.subject || "General"}>
      {editing ? (
        <Field
          name={"Subject " + (index + 1) + "." + (taskIndex + 1)}
          value={topic.subject}
          max={60}
          save={(v) =>
            change?.((p) => {
              p.steps[index].tasks[taskIndex].subject = v || undefined;
            })
          }
        />
      ) : (
        <small>{topic.subject || "General"}</small>
      )}
      <div role="group" aria-label={"Confidence for " + topic.text}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            aria-label={n + " out of 5"}
            aria-pressed={topic.confidence === n}
            data-filled={n <= (topic.confidence ?? 0)}
            onClick={() =>
              change?.((p) => {
                const t = p.steps[index].tasks[taskIndex];
                t.confidence = t.confidence === n ? undefined : n;
              })
            }
          />
        ))}
      </div>
    </div>
  );
}

export function Budget({ plan, editing, change }: Props) {
  const total = plan.steps.reduce((sum, s) => sum + (s.minutes ?? 0), 0);
  const missing = plan.steps.filter((s) => !s.minutes).length;
  const slot = plan.slotMinutes;
  const scale = Math.max(total, slot ?? 0, 1);
  return (
    <section className="practice">
      <h2>Time budget</h2>
      {editing && (
        <Minutes
          name="Speaking slot"
          value={slot}
          save={(v) =>
            change?.((p) => {
              p.slotMinutes = v;
            })
          }
        />
      )}
      <div className="timeSummary">
        <strong>{total ? total + " min planned" : "No timings set"}</strong>
        {slot && (
          <span>
            {slot} min slot ·{" "}
            {total > slot
              ? total - slot + " min over"
              : slot === total
                ? "Fully allocated"
                : slot - total + " min unallocated"}
          </span>
        )}
      </div>
      {total > 0 && (
        <div className="allocation">
          {plan.steps.map((s, i) =>
            s.minutes ? (
              <div
                key={s.id}
                style={{ width: (s.minutes / scale) * 100 + "%" }}
                title={s.title + " · " + s.minutes + " min"}
              >
                {s.minutes / scale > 0.09 ? i + 1 : ""}
              </div>
            ) : null,
          )}
        </div>
      )}
      {missing > 0 && (
        <small>
          {missing} {missing === 1 ? "slide needs" : "slides need"} timing
        </small>
      )}
      <div className="scriptLines">
        {(["opening", "closing"] as const).map(
          (k) =>
            (editing || plan[k]) && (
              <div key={k}>
                <strong>
                  {k === "opening" ? "Opening line" : "Closing line"}
                </strong>
                {editing ? (
                  <Field
                    name={k + " line"}
                    value={plan[k]}
                    max={900}
                    save={(v) =>
                      change?.((p) => {
                        p[k] = v || undefined;
                      })
                    }
                  />
                ) : (
                  <div>{plan[k]}</div>
                )}
              </div>
            ),
        )}
      </div>
      <h2>Slide by slide</h2>
    </section>
  );
}

function clock(seconds: number) {
  return (
    Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0") +
    ":" +
    String(seconds % 60).padStart(2, "0")
  );
}
export function Rehearsal({ plan, editing, change }: Props) {
  const [start, setStart] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (start === null) return;
    const id = setInterval(
      () => setElapsed(Math.max(0, Math.floor((Date.now() - start) / 1000))),
      250,
    );
    return () => clearInterval(id);
  }, [start]);
  const slot = plan.slotMinutes;
  const qa = plan.qa ?? [];
  return (
    <section className="practice">
      <h2>Rehearsal</h2>
      <div className="rehearsal" data-slot={slot}>
        <output role="timer">{clock(elapsed)}</output>
        <button
          onClick={() => {
            if (start === null) {
              setElapsed(0);
              setStart(Date.now());
              return;
            }
            const seconds = Math.min(
              86400,
              Math.max(0, Math.floor((Date.now() - start) / 1000)),
            );
            setStart(null);
            setElapsed(0);
            change?.((p) => {
              p.runs = [seconds, ...p.runs].slice(0, 30);
            });
          }}
        >
          {start === null ? "Start rehearsal" : "Stop and log"}
        </button>
      </div>
      <div className="runLog" aria-live="polite">
        {plan.runs.map((s, i) => (
          <div key={i}>
            {clock(s)}
            {slot
              ? s === slot * 60
                ? " · On time"
                : " · " +
                  clock(Math.abs(slot * 60 - s)) +
                  (s > slot * 60 ? " over" : " under")
              : ""}
          </div>
        ))}
      </div>
      {(editing || qa.length > 0) && <h2>Q&amp;A prep</h2>}
      {qa.map((item, i) =>
        editing ? (
          <div className="question" key={i}>
            {(["question", "answer"] as const).map((k) => (
              <Field
                key={k}
                name={k + " " + (i + 1)}
                value={item[k]}
                max={k === "question" ? 240 : 1200}
                save={(v) => {
                  if (v)
                    change?.((p) => {
                      p.qa![i][k] = v;
                    });
                }}
              />
            ))}
            <button
              onClick={() =>
                change?.((p) => {
                  p.qa?.splice(i, 1);
                })
              }
            >
              Remove question
            </button>
          </div>
        ) : (
          <details key={i}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ),
      )}
      {editing && qa.length < 12 && (
        <button
          onClick={() =>
            change?.((p) => {
              (p.qa ??= []).push({
                question: "New question",
                answer: "Your answer",
              });
            })
          }
        >
          Add question
        </button>
      )}
    </section>
  );
}
