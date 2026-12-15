import { ListChecks } from "lucide-react";
import type { Roadmap } from "../../src/roadmap";
import { useRef, useState, type CSSProperties } from "react";

export function Trail({ plan, preview }: { plan: Roadmap; preview: boolean }) {
  const n = plan.steps.length;
  if (n < 2) return null;
  const points = plan.steps.map((_, i) => [
    ((i + 0.5) * 1000) / n,
    [53, 23, 66, 35, 72, 28, 54][i % 7],
  ]);
  const path = points
    .map(([x, y], i) =>
      i === 0
        ? `M${x} ${y}`
        : `C${x - 500 / n} ${points[i - 1][1]} ${x - 500 / n} ${y} ${x} ${y}`,
    )
    .join(" ");
  return (
    <div
      className={n > 7 ? "journey extended" : "journey"}
      aria-label="Milestones"
      role="group"
    >
      <svg
        className="route"
        aria-hidden="true"
        viewBox="0 0 1000 100"
        preserveAspectRatio="none"
        fill="none"
      >
        {plan.theme === "field-notebook" &&
          Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              stroke="currentColor"
              opacity=".105"
              strokeWidth=".65"
              vectorEffect="non-scaling-stroke"
              transform={`translate(0,${i * 7 - 18})`}
              d="M0 76C140 72 207 -10 433 25S680 120 1000 10"
            />
          ))}
        <path
          d={path}
          stroke="var(--rule)"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
        <path
          className="trace"
          pathLength="1"
          d={path}
          stroke="var(--highlight)"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {plan.steps.map((s, i) => {
        const Tag = preview ? "div" : "button";
        return (
          <Tag
            key={s.id}
            className="stop"
            style={
              {
                "--y": points[i][1] + "%",
                "--delay": 0.15 + (1.35 * i) / (n - 1) + "s",
              } as CSSProperties
            }
            data-complete={s.tasks.every((t) => t.done)}
            aria-label={"Go to " + s.title}
            onClick={() => {
              const row = document.getElementById("step-" + s.id);
              const fold = row?.querySelector<HTMLButtonElement>(".fold");
              if (fold?.getAttribute("aria-expanded") === "false") fold.click();
              requestAnimationFrame(() => {
                fold?.focus({ preventScroll: true });
                row?.scrollIntoView({
                  block: "start",
                  behavior: matchMedia("(prefers-reduced-motion: reduce)")
                    .matches
                    ? "instant"
                    : "smooth",
                });
              });
            }}
          >
            <b>{i + 1}</b>
            <span>
              {s.label && <small>{s.label}</small>}
              {s.title}
            </span>
          </Tag>
        );
      })}
    </div>
  );
}

type Props = {
  plan: Roadmap;
  onCheck?: (i: number, j: number) => void;
  onReminders?: (items: Roadmap["reminders"]) => void;
};
export function Checklist({ plan, onCheck, onReminders }: Props) {
  const dock = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const pinned = useRef(false);
  function close() {
    pinned.current = false;
    setOpen(false);
  }
  const reminders = plan.reminders;
  return (
    <div
      className="dock"
      ref={dock}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={() => {
        if (!pinned.current && !dock.current?.querySelector("form input:focus"))
          close();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          close();
          dock.current?.querySelector("button")?.focus();
        }
      }}
    >
      <button
        className="tab"
        aria-label="Checklist"
        aria-expanded={open}
        onClick={() => {
          if (pinned.current) close();
          else {
            pinned.current = true;
            setOpen(true);
          }
        }}
      >
        <ListChecks size={19} aria-hidden="true" />
        <span>Checklist</span>
      </button>
      <div className="drawer" hidden={!open}>
        <div className="drawerHead">
          {plan.layout === "study"
            ? "Study checklist"
            : plan.layout === "presentation"
              ? "Before you present"
              : "Quick checklist"}
          <button
            aria-label="Close checklist"
            onClick={() => {
              close();
              dock.current?.querySelector("button")?.focus();
            }}
          >
            ×
          </button>
        </div>
        {plan.steps.map((s, i) => (
          <div key={s.id}>
            <strong>{s.label || s.title}</strong>
            {s.tasks.map((t, j) => (
              <label key={t.id}>
                <input
                  type="checkbox"
                  data-link={i + "-" + j}
                  checked={t.done}
                  onChange={() => onCheck?.(i, j)}
                />
                <span>{t.text}</span>
              </label>
            ))}
          </div>
        ))}
        <strong>Personal reminders</strong>
        <div className="reminders">
          {reminders.map((t) => (
            <div className="reminder" key={t.id}>
              <label>
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={() =>
                    onReminders?.(
                      reminders.map((r) =>
                        r.id === t.id ? { ...r, done: !r.done } : r,
                      ),
                    )
                  }
                />
                <span>{t.text}</span>
              </label>
              <button
                aria-label="Remove reminder"
                onClick={() => {
                  dock.current
                    ?.querySelector<HTMLInputElement>("form input")
                    ?.focus();
                  onReminders?.(reminders.filter((r) => r.id !== t.id));
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const input = e.currentTarget.querySelector("input")!;
            if (input.value.trim() && reminders.length < 20) {
              onReminders?.([
                ...reminders,
                {
                  id: crypto.randomUUID(),
                  text: input.value.trim(),
                  done: false,
                },
              ]);
              input.value = "";
            }
          }}
        >
          <input
            aria-label="New reminder"
            placeholder="Add a reminder"
            maxLength={180}
            required
          />
          <button disabled={reminders.length >= 20}>Add</button>
        </form>
      </div>
    </div>
  );
}

export function Fold({ title, index }: { title: string; index: number }) {
  const [expanded, setExpanded] = useState(index === 0);
  return (
    <button
      className="fold"
      aria-label={"Toggle " + title}
      aria-expanded={expanded}
      onClick={() => setExpanded(!expanded)}
    >
      {expanded ? "Hide" : "Show"}
    </button>
  );
}

export const trailStyle = `
.paper[data-trail]{max-width:1060px;--sans:"Instrument Sans Variable",Arial,sans-serif;font:17px/1.5 var(--sans);--inset:clamp(18px,5vw,62px);padding:var(--inset)}
.paper[data-trail] h1{font-weight:680;font-size:clamp(34px,7.6cqw,69px);line-height:1.02;letter-spacing:-.036em}
.paper[data-trail] h2{font-weight:650;font-size:clamp(24px,4cqw,34px);line-height:1.12;letter-spacing:-.035em}
.paper[data-trail] .mast p{max-width:58ch;font-size:clamp(16px,2.4cqw,20px);text-wrap:pretty}
.paper[data-theme=field-notebook][data-trail] h1{max-width:17ch;margin-top:30px}
.paper[data-theme=field-notebook][data-trail] .cover{border:none}
.paper[data-theme=field-notebook][data-trail] .cover .meta{border-bottom:1px solid var(--rule);padding-bottom:15px;color:#286454}
.paper[data-theme=retro-poster][data-trail] h1{font-size:clamp(28px,6.8cqw,58px);letter-spacing:-.035em;line-height:1.01;margin-top:26px}
.paper[data-theme=mono][data-trail] h1{font-weight:540;letter-spacing:-.054em}
.paper[data-theme=mono][data-trail] .meta{font-family:ui-monospace,monospace}
.paper[data-theme=signal-red][data-trail] h1{font-size:clamp(38px,9.2cqw,84px);letter-spacing:-.057em;line-height:.98}
.paper[data-theme=playful-minimal][data-trail] h1{letter-spacing:-.04em;font-weight:700;line-height:1.05}
.paper .journey{position:relative;display:flex;height:clamp(220px,27cqw,260px);margin:20px 0;border-bottom:1px solid var(--rule)}
.paper .route{position:absolute;width:100%;height:65%;overflow:visible;top:0}
.paper .trace{stroke-dasharray:1;animation:drawRoute 1.55s ease-in-out both}
.paper .stop,.paper .fold,.paper .dock button{border:0;background:none;border-radius:0;box-shadow:none;color:inherit;cursor:pointer;transform:none;transition:none}
.paper .stop{display:block;position:relative;flex:1;height:65%;padding:0;animation:showStop .32s var(--delay) ease-out both;font:600 14px/1.2 var(--sans)}
.paper .stop b,.paper .stop span{position:absolute;top:var(--y);left:50%;transform:translate(-50%,-50%)}
.paper .stop small{display:block;color:var(--highlight);font:600 11px/1.5 ui-monospace,monospace;letter-spacing:.05em;text-transform:uppercase;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

.paper[data-theme=retro-poster][data-trail] li .meta{display:flex;width:fit-content;align-items:center}
.paper[data-trail] .meta:has(.fold){align-items:center}
.paper .stop b{width:32px;height:32px;border:2px solid var(--highlight);background:var(--page);display:grid;place-items:center;border-radius:100%;transform:none;margin:-16px}
.paper .stop span{transform:translateX(-50%);margin-top:24px;width:96%;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.paper .stop:is(:hover,:focus-visible) b,.paper .stop[data-complete=true] b{background:var(--highlight);color:var(--page);scale:1.16}
.paper .stop[data-complete=true] b:after{content:"✓";font-size:16px}
.paper[data-theme=retro-poster] .stop b{border-radius:3px;box-shadow:3px 3px var(--ink)}
.paper[data-theme=mono] .stop b{border-radius:1px;font-family:monospace}
.paper[data-theme=mono] .route{mask:repeating-linear-gradient(to right,black 0 6px,transparent 6px 10px)}
.paper[data-theme=mono][data-trail] h2{font-size:clamp(23px,3.2cqw,29px);font-weight:550;letter-spacing:-.025em}
.paper[data-theme=signal-red] .stop b{font-size:16px;border-radius:0;color:var(--page);background:var(--highlight)}
.paper[data-theme=signal-red] .stop:is(:hover,:focus-visible) b{background:var(--ink);border-color:var(--ink)}
.paper[data-theme=playful-minimal] .stop:is(:hover,:focus-visible) b{rotate:-10deg}
.paper[data-theme=retro-poster] .stop:is(:hover,:focus-visible) b{rotate:7deg}
.paper .stop b{transition:scale .18s,background .18s,rotate .18s}
.paper .stop[data-complete=true] b{font-size:0;display:flex;justify-content:center;align-items:center}
.mini .journey *,.proof .journey *{animation:none!important}
.paper[data-theme=playful-minimal] .stop b{box-shadow:2px 2px var(--ink)}
.paper .fold{font:600 12px/1.2 var(--sans);border:1px solid currentColor;padding:6px 10px;border-radius:6px;align-self:start}
.paper .fold:is(:hover,:focus-visible){color:var(--page);background:var(--highlight)}
.paper li:has(.fold[aria-expanded=false]) :is(p,.phaseTasks){display:none}
.paper li:has(.fold[aria-expanded=true]) .phaseTasks{animation:showStop .22s ease-out}
.paper[data-trail] .task:hover{background:color-mix(in srgb,var(--highlight) 7%,transparent)}
.paper[data-trail] .task input:checked{animation:taskDone .28s ease}
.paper .readingBar{margin:0 0 18px;padding:10px 0 16px;border-bottom:1px solid var(--rule)}
.paper .readingBar .meta{align-items:center;flex-wrap:wrap;gap:4px 12px}
.paper .dock{position:sticky;top:15px;z-index:5;width:max-content;margin:calc(16px - var(--inset)) calc(0px - var(--inset)) -36px auto;font:500 15px/1.35 var(--sans);color:white}
.paper .dock .tab{height:36px;display:flex;align-items:center;background:var(--ink);border-radius:12px 0 0 12px;color:var(--page);padding:0 10px;gap:0;font:600 14px var(--sans)}
.paper .tab span{max-width:0;overflow:hidden;transition:max-width .18s,padding .18s}
.paper .tab:is(:focus-visible,[aria-expanded=true]) span{max-width:95px;padding-left:8px}
@container(max-width:720px){
 .paper .dock{position:relative;top:auto}
 .paper .readingBar{padding-right:32px}
}
.paper .drawer{position:absolute;right:0;top:100%;width:min(342px,calc(100cqw + var(--inset)));max-height:calc(75dvh - 64px);overflow:auto;overscroll-behavior:contain;background:#182637;border-radius:12px 0 12px 12px;padding:18px;box-shadow:0 12px 36px #14274133;animation:revealList .2s ease-out}
.paper .drawerHead,.paper .reminder,.paper .drawer form,.paper .drawer label{display:flex;align-items:center;justify-content:space-between;gap:9px}
.paper .drawerHead{font-size:19px;font-weight:650}
.paper .drawer strong{display:block;color:#a7ddcb;margin:16px 0 4px;font-size:14px}
.paper .drawer label{padding:6px 0;align-items:start;justify-content:start;cursor:pointer;flex:1}
.paper .drawer button{color:white;font:500 21px var(--sans);padding:3px 8px;border-radius:6px}
.paper .drawer button:hover,.paper .drawer label:hover{background:#ffffff18}
.paper .drawer form{margin-top:10px}
.paper .drawer form input{width:0;flex:1;height:36px;border:1px solid #ffffff66;border-radius:6px;color:white;background:#ffffff13;padding:6px;font:inherit}
.paper .drawer input::placeholder{color:#d1dae4}
.paper .drawer form button{font:600 15px var(--sans);padding:8px 12px;color:#122335;background:#a7ddcb}
@keyframes drawRoute{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes showStop{from{opacity:0;translate:0 6px}to{opacity:1;translate:0 0}}
@keyframes revealList{from{opacity:0;translate:16px 0}}
@keyframes taskDone{50%{scale:1.16}}
 .paper .journey.extended{height:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:10px;padding-bottom:20px}
.paper .extended .route{display:none}
.paper .extended .stop{display:flex;gap:10px;align-items:center;text-align:left;height:auto;min-height:48px}
.paper .extended .stop b,.paper .extended .stop span{position:static;transform:none;margin:0}
.paper .extended .stop b{flex:none}
.paper .extended .stop span{flex:1}
@container(max-width:620px){
 .paper .journey.extended{display:flex;gap:0}
 .paper .journey{height:auto;flex-direction:column;gap:0;padding-bottom:16px}
 .paper .route{display:none}
 .paper .stop{display:flex;align-items:center;text-align:left;min-height:48px;gap:12px;--delay:0s!important}
 .paper .stop b,.paper .stop span{position:static;transform:none;margin:0}
 .paper .stop b{flex:none;z-index:1}
 .paper .stop:not(:last-child):before{content:"";position:absolute;top:50%;left:15px;height:100%;border-left:2px dotted var(--highlight)}
 .paper .stop span{display:block;flex:1}
}
@media(prefers-reduced-motion:reduce),print{
 .paper[data-trail] *{animation:none!important;transition:none!important}
}
@media print{
 .paper .dock,.paper .fold{display:none}
 .paper .readingBar{margin-top:0}
 .paper li:has(.fold) :is(p,.phaseTasks){display:block!important}
}
`;
