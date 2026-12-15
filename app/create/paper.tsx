import {
  Budget,
  Confidence,
  Deadline,
  Minutes,
  Rehearsal,
  Subjects,
  type Change,
} from "./practice";
import { practiceStyle } from "./practiceStyle";
import type { Roadmap } from "../../src/roadmap";
import { kinds, fieldLimits } from "../../src/roadmap";
import { palettes, presetStyle, Motif } from "./presets";
import { Trail, Checklist, Fold, trailStyle } from "./trail";
import { offline, practiceOffline } from "./offline";
import type { CSSProperties } from "react";

export const paperStyle = `
.paper * {box-sizing:border-box;min-width:0}
.paper {--rule:color-mix(in srgb,var(--ink) 18%,transparent);--wash:color-mix(in srgb,var(--highlight) 9%,var(--page));}
.paper .cover{position:relative}
.paper .mast{display:flex;align-items:center;gap:4%}
.paper .mast>div{flex:1}
.paper .motif{color:var(--highlight);width:24%;height:auto;flex:none}
.paper .meter{background:var(--rule);height:4px;margin:16px 0}
.paper .meter i{display:block;width:var(--progress);height:100%;background:var(--highlight)}
.paper .number{display:none}
.paper .task span{flex:1}

.paper {box-sizing:border-box;container-type:inline-size;margin:auto;max-width:860px;min-width:0;padding:clamp(22px,5%,58px);border:1px solid #152f451a;overflow-wrap:anywhere;color:var(--ink);font:16px/1.55 system-ui,sans-serif;background:var(--page);border-radius:6px}
.paper[data-theme="field-notebook"]{background-image:linear-gradient(#284a6709 1px,transparent 1px),linear-gradient(90deg,#284a6709 1px,transparent 1px);background-size:22px 22px}
.paper .meta{font:bold 12px/1.5 monospace;text-transform:uppercase;letter-spacing:.09em;color:var(--highlight);display:flex;justify-content:space-between;gap:12px}
.paper h1,.paper h2{text-wrap:balance;font-weight:570;font-family:var(--heading);letter-spacing:-.04em;line-height:1.1;margin:16px 0 10px}
.paper h1{font-size:clamp(32px,8cqw,58px)}
.paper h2{font-size:clamp(23px,5cqw,32px);margin:6px 0}
.paper p{margin:8px 0 16px}
.paper ol{padding:0;list-style:none;margin:var(--gap) 0 0}
.paper li{position:relative;min-width:0;scroll-margin:20px}
.paper[data-format=project][data-theme=field-notebook] li{border-left:2px dashed color-mix(in srgb,var(--highlight) 40%,transparent);margin-left:8px;padding:0 0 var(--gap) clamp(20px,5cqw,36px)}
.paper[data-format=project][data-theme=field-notebook] li:last-child{border-color:transparent;padding-bottom:0}
.paper[data-format=project][data-theme=field-notebook] li:before{content:"";position:absolute;top:3px;left:-9px;width:12px;height:12px;border:2px solid var(--page);box-shadow:0 0 0 2px var(--highlight);border-radius:50%;background:var(--highlight)}
.paper[data-format=study] ol{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:calc(var(--gap)*.6)}
.paper[data-format=study] li{border-top:3px solid var(--highlight);background:color-mix(in srgb,var(--highlight) 6%,transparent);padding:18px}
.paper[data-format=presentation] li{padding:var(--gap) 0;border-top:1px solid var(--highlight)}
.paper[data-format=presentation] h2{font-size:clamp(30px,6cqw,50px)}
.paper .task{display:flex;align-items:flex-start;gap:10px;padding:calc(var(--gap)*.18) 0;cursor:pointer}
.paper input{width:18px;height:18px;flex:none;margin:3px 0;accent-color:var(--highlight)}
.paper input:checked + span{text-decoration:line-through;opacity:.7}
.paper li+li{margin-top:var(--gap)}
.paper[data-format=study] li+li,.paper[data-theme=field-notebook] li+li{margin-top:0}
${presetStyle}
${trailStyle}
${practiceStyle}
`;
export type Target = {
  field: keyof typeof fieldLimits;
  step?: string;
  task?: string;
};
export function read(plan: Roadmap, t: Target) {
  const step = plan.steps.find((s) => s.id === t.step);
  if (t.field === "summary") return plan.summary;
  if (t.field === "task") return step?.tasks.find((k) => k.id === t.task)?.text;
  if (t.field === "title" && !t.step) return plan.title;
  return step ? (step[t.field] ?? "") : undefined;
}
export function write(plan: Roadmap, t: Target, value: string) {
  const step = plan.steps.find((s) => s.id === t.step);
  if (t.field === "summary") plan.summary = value;
  else if (t.field === "task") {
    const task = step?.tasks.find((k) => k.id === t.task);
    if (task) task.text = value;
  } else if (t.field === "title" && !t.step) plan.title = value;
  else if (step) step[t.field] = value;
}
type Editing = {
  target: Target;
  select: (t: Target) => void;
  commit: (t: Target, value: string) => void;
  locked: boolean;
};
export function Paper({
  plan,
  preview = false,
  onCheck,
  onReminders,
  change,
  edit,
}: {
  plan: Roadmap;
  preview?: boolean;
  change?: Change;
  onReminders?: (items: Roadmap["reminders"]) => void;
  onCheck?: (step: number, task: number) => void;
  edit?: Editing;
}) {
  const [background, color, accent, font] = palettes[plan.theme];
  const trail =
    plan.layout === "project" &&
    [
      "field-notebook",
      "retro-poster",
      "mono",
      "signal-red",
      "playful-minimal",
    ].includes(plan.theme);
  const study = plan.layout === "study";
  const talk = plan.layout === "presentation";
  const interactive = (trail || study || talk) && !edit && !preview;
  const controls = {
    plan,
    editing: !!edit,
    change: edit?.locked ? undefined : change,
  };
  const dark = plan.theme === "stage-gold";
  const highlight = {
    default: accent,
    rose: dark ? "#ffafba" : "#a92752",
    green: dark ? "#a5efd6" : "#12634b",
    blue: dark ? "#9cd5ff" : "#1854ad",
  }[plan.accent];
  const heading = {
    default: font,
    serif: "Georgia,serif",
    sans: "Arial,sans-serif",
    mono: "monospace",
  }[plan.font];
  const gap = { compact: 20, comfortable: 32, spacious: 48 }[plan.density];
  const tasks = plan.steps.flatMap((s) => s.tasks);
  const completed = tasks.filter((t) => t.done).length;
  function text(t: Target, name: string) {
    const value = read(plan, t) ?? "";
    if (!edit) return value;
    const selected =
      edit.target.field === t.field &&
      edit.target.step === t.step &&
      edit.target.task === t.task;
    return (
      <textarea
        key={value}
        rows={1}
        className="direct"
        aria-label={name}
        data-selected={selected}
        readOnly={edit.locked}
        placeholder={name}
        maxLength={fieldLimits[t.field]}
        defaultValue={value}
        onFocus={() => edit.select(t)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.currentTarget.value = value;
            e.currentTarget.blur();
          }
        }}
        onBlur={(e) => {
          const next = e.currentTarget.value.trim();
          e.currentTarget.value = value;
          if (next !== value) edit.commit(t, next);
        }}
      />
    );
  }
  const status = (
    <div className="meta">
      {kinds[plan.kind]}
      <span id={preview ? undefined : "count"}>
        {completed} / {tasks.length} done
      </span>
    </div>
  );
  return (
    <article
      className="paper"
      data-theme={plan.theme}
      data-trail={trail ? "" : undefined}
      data-format={plan.layout}
      style={
        {
          "--page": background,
          "--progress": (completed / tasks.length) * 100 + "%",
          "--ink": color,
          "--highlight": highlight,
          "--heading": heading,
          "--gap": gap + "px",
        } as CSSProperties
      }
    >
      {interactive && (
        <>
          <Checklist plan={plan} onCheck={onCheck} onReminders={onReminders} />
          <div className="readingBar">{status}</div>
        </>
      )}
      <div className="cover">
        {!interactive && status}
        {study && !preview && <Deadline {...controls} />}
        <div className="mast">
          <div>
            <h1>{text({ field: "title" }, "Document title")}</h1>
            <p>{text({ field: "summary" }, "Summary")}</p>
          </div>
          <Motif theme={plan.theme} />
        </div>
        <div className="meter" aria-hidden="true">
          <i />
        </div>
      </div>
      {trail && !edit && <Trail plan={plan} preview={preview} />}
      {study && !preview && <Subjects {...controls} />}
      {talk && !preview && <Budget {...controls} />}
      <ol>
        {plan.steps.map((step, i) => (
          <li key={step.id} id={preview ? undefined : "step-" + step.id}>
            <div className="number" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </div>
            <div className="sectionCopy">
              <div className="meta">
                {text({ field: "label", step: step.id }, "Label " + (i + 1))}
                {talk &&
                  (edit ? (
                    <Minutes
                      name={"Slide " + (i + 1) + " duration"}
                      value={step.minutes}
                      save={(v) =>
                        controls.change?.((p) => {
                          p.steps[i].minutes = v;
                        })
                      }
                    />
                  ) : step.minutes ? (
                    <span>{step.minutes} min</span>
                  ) : null)}
                {interactive && <Fold title={step.title} index={i} />}
              </div>
              <h2>
                {text(
                  { field: "title", step: step.id },
                  "Section title " + (i + 1),
                )}
              </h2>
              <p>
                {text(
                  { field: "detail", step: step.id },
                  "Description " + (i + 1),
                )}
              </p>
            </div>
            <div className="phaseTasks">
              {talk && <strong className="cueLabel">Speaker notes</strong>}
              {step.tasks.map((task, j) => {
                if (preview)
                  return (
                    <div className="task" key={task.id}>
                      {task.done ? "☑" : "☐"} <span>{task.text}</span>
                    </div>
                  );
                const Row = edit ? "div" : "label";
                return (
                  <div key={task.id} className="topic">
                    <Row className="task">
                      <input
                        data-link={i + "-" + j}
                        aria-label={task.text}
                        type="checkbox"
                        checked={task.done}
                        disabled={edit?.locked}
                        onChange={() => onCheck?.(i, j)}
                      />
                      {edit ? (
                        text(
                          { field: "task", step: step.id, task: task.id },
                          "Task " + (i + 1) + "." + (j + 1),
                        )
                      ) : (
                        <span>{task.text}</span>
                      )}
                    </Row>
                    {study && (
                      <Confidence {...controls} index={i} taskIndex={j} />
                    )}
                  </div>
                );
              })}
            </div>
          </li>
        ))}
      </ol>
      {talk && !preview && <Rehearsal {...controls} />}
    </article>
  );
}
export async function download(plan: Roadmap) {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const html =
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Timelines document</title><style>body{background:#edf1f5}' +
    (document.getElementById("export-fonts")?.textContent ?? "") +
    paperStyle +
    "</style><body>" +
    renderToStaticMarkup(<Paper plan={plan} />) +
    `<script>${offline}${plan.layout === "project" ? "" : practiceOffline}</script></body></html>`;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([html], { type: "text/html;charset=utf-8" }),
  );
  link.download =
    (plan.title.replace(/[^a-z0-9-]+/gi, "-").slice(0, 64) || "document") +
    ".html";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
