import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Copy,
  Download,
  ListTree,
  Pencil,
  Plus,
  Redo2,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Undo2,
  X,
  KeyRound,
} from "lucide-react";
import {
  fieldLimits,
  maxSections,
  formats,
  roadmapSchema,
  type Roadmap,
} from "../../src/roadmap";
import { download, Paper, read, write, type Target } from "./paper";
import { providers, type Provider } from "../../src/domain/providers";
import { Bird } from "../brand";
import { Themes } from "./themes";

const task = () => ({ id: crypto.randomUUID(), text: "New task", done: false });
const title: Target = { field: "title" };
export function Workspace({
  plan,
  save,
  close,
  status,
  provider,
  apiKey,
  settings,
}: {
  plan: Roadmap;
  save: (value: Roadmap) => void;
  close: () => void;
  status: string;
  provider: Provider;
  apiKey: string;
  settings: () => void;
}) {
  const [edit, setEdit] = useState(false);
  const [outline, setOutline] = useState(false);
  const [properties, setProperties] = useState(false);
  const [target, setTarget] = useState<Target>(title);
  const [prompt, setPrompt] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const undo = useRef<Roadmap[]>([]);
  const redo = useRef<Roadmap[]>([]);
  const latest = useRef(plan);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const compact = matchMedia("(max-width: 980px)");
    const collapse = () => {
      if (compact.matches) setOutline(false);
    };
    compact.addEventListener("change", collapse);
    return () => {
      compact.removeEventListener("change", collapse);
      controller.current?.abort();
    };
  }, []);
  useEffect(() => {
    const viewport = stage.current;
    if (!edit || !viewport) return;
    const observer = new ResizeObserver(() => {
      viewport
        .querySelector('[data-selected="true"]')
        ?.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [edit]);
  const current = read(plan, target) === undefined ? title : target;
  const index = plan.steps.findIndex((s) => s.id === current.step);
  const section = plan.steps[index];
  const row = section?.tasks.findIndex((t) => t.id === current.task) ?? -1;
  const scope =
    (row >= 0
      ? "Task " + (row + 1)
      : current.field === "detail"
        ? "Description"
        : current.field === "label"
          ? "Label"
          : current.field === "summary"
            ? "Summary"
            : "Title") +
    " · " +
    (section ? section.title : "Document");
  function select(t: Target) {
    if (!controller.current) {
      if (
        t.step !== target.step ||
        t.task !== target.task ||
        t.field !== target.field
      )
        setPrompt("");
      setTarget(t);
    }
  }
  function apply(next: Roadmap) {
    latest.current = next;
    save(next);
    setError("");
    if (read(next, target) === undefined) {
      setTarget(title);
      setPrompt("");
    }
  }
  function change(fn: (draft: Roadmap) => void) {
    const before = latest.current;
    const draft = structuredClone(before);
    fn(draft);
    const result = roadmapSchema.safeParse(draft);
    if (!result.success) {
      setError(
        "Titles, summaries and tasks need text. The previous value was kept.",
      );
      return;
    }
    undo.current = [...undo.current.slice(-39), before];
    redo.current = [];
    apply(result.data);
  }
  function travel(back: boolean) {
    const from = back ? undo : redo,
      to = back ? redo : undo;
    const next = from.current.pop();
    if (next) {
      to.current.push(latest.current);
      apply(next);
    }
  }
  function focusStep(id?: string) {
    select(id ? { field: "title", step: id } : title);
    if (matchMedia("(max-width: 980px)").matches) {
      setOutline(false);
      setProperties(false);
    }
    requestAnimationFrame(() => {
      const element = id
        ? document.getElementById("step-" + id)
        : stage.current?.querySelector("h1");
      element?.scrollIntoView({ block: "start" });
      element
        ?.querySelector<HTMLTextAreaElement>("h2 textarea, h1 textarea")
        ?.focus({ preventScroll: true });
    });
  }
  function insert(copy = false) {
    const id = crypto.randomUUID();
    change((p) => {
      const source = copy ? p.steps[index] : null;
      const step = source
        ? {
            ...source,
            id,
            tasks: source.tasks.map((t) => ({
              ...t,
              id: crypto.randomUUID(),
              done: false,
              confidence: undefined,
            })),
          }
        : { id, title: "New section", label: "", detail: "", tasks: [task()] };
      p.steps.splice(section ? index + 1 : p.steps.length, 0, step);
    });
    focusStep(id);
  }
  function move(offset: number) {
    change((p) => {
      if (row >= 0) {
        const tasks = p.steps[index].tasks;
        tasks.splice(row + offset, 0, tasks.splice(row, 1)[0]);
      } else p.steps.splice(index + offset, 0, p.steps.splice(index, 1)[0]);
    });
  }
  async function revise() {
    if (!apiKey) {
      settings();
      return;
    }
    if (!prompt.trim() || controller.current) return;
    const source = latest.current;
    const signal = new AbortController();
    controller.current = signal;
    setBusy(true);
    setError("");
    const form = new FormData();
    form.set("action", "revise");
    form.set("provider", provider);
    form.set("key", apiKey);
    form.set("brief", prompt.trim());
    form.set("field", current.field);
    form.set("original", read(source, current) ?? "");
    form.set(
      "context",
      [source.title, source.summary, section?.title, section?.detail]
        .filter(Boolean)
        .join("\n"),
    );
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        body: form,
        signal: signal.signal,
      });
      const data = await response.json();
      if (signal.signal.aborted) return;
      if (!response.ok) {
        setError(data.error ?? "Revision failed.");
        return;
      }
      if (
        source !== latest.current ||
        typeof data.text !== "string" ||
        !data.text.trim() ||
        data.text.length > fieldLimits[current.field]
      ) {
        setError("The change could not be safely applied. Your text was kept.");
        return;
      }
      change((p) => write(p, current, data.text.trim()));
      setPrompt("");
    } catch {
      if (!signal.signal.aborted)
        setError("Couldn’t revise this text. Try again.");
    } finally {
      controller.current = null;
      setBusy(false);
    }
  }
  const commands = (
    <>
      <button
        disabled={busy || plan.steps.length >= maxSections}
        onClick={() => insert()}
      >
        <Plus />
        Add section
      </button>
      {section && (
        <>
          <button
            disabled={busy || section.tasks.length >= 8}
            onClick={() => {
              if (matchMedia("(max-width:980px)").matches) setProperties(false);
              const item = task();
              change((p) => p.steps[index].tasks.push(item));
              select({ step: section.id, task: item.id, field: "task" });
              requestAnimationFrame(() =>
                document
                  .getElementById("step-" + section.id)
                  ?.querySelector<HTMLTextAreaElement>(
                    ".topic:last-child .task textarea",
                  )
                  ?.focus(),
              );
            }}
          >
            <Plus />
            Add task
          </button>
          <button
            disabled={busy || plan.steps.length >= maxSections}
            onClick={() => insert(true)}
          >
            <Copy />
            Duplicate section
          </button>
          <div className="row">
            <button
              disabled={busy || (row >= 0 ? row : index) === 0}
              onClick={() => move(-1)}
            >
              <ArrowUp />
              Up
            </button>
            <button
              disabled={
                busy ||
                (row >= 0
                  ? row === section.tasks.length - 1
                  : index === plan.steps.length - 1)
              }
              onClick={() => move(1)}
            >
              <ArrowDown />
              Down
            </button>
          </div>
          <button
            disabled={
              busy ||
              (row >= 0 ? section.tasks.length : plan.steps.length) === 1
            }
            onClick={() =>
              change((p) => {
                if (row >= 0) p.steps[index].tasks.splice(row, 1);
                else p.steps.splice(index, 1);
              })
            }
          >
            <Trash2 />
            Delete {row >= 0 ? "task" : "section"}
          </button>
        </>
      )}
    </>
  );
  return (
    <main
      className="workspace"
      onKeyDown={(event) => {
        if (
          busy ||
          !(event.ctrlKey || event.metaKey) ||
          event.target instanceof HTMLInputElement ||
          event.target instanceof HTMLTextAreaElement
        )
          return;
        const key = event.key.toLowerCase();
        if (key === "z" || key === "y") {
          event.preventDefault();
          travel(key === "z" && !event.shiftKey);
        }
      }}
    >
      <div className="tools">
        <button disabled={busy} onClick={close} aria-label="Back to Create">
          <ArrowLeft />
          <span>Create</span>
        </button>
        <div className="docName">
          <Bird />
          <strong title={plan.title}>{plan.title}</strong>
          <small>{status}</small>
        </div>
        {edit && (
          <div className="subtools">
            <button
              aria-expanded={outline}
              onClick={() => {
                setOutline(!outline);
                if (innerWidth <= 980) setProperties(false);
              }}
            >
              <ListTree />
              Outline
            </button>
            <button
              aria-expanded={properties}
              onClick={() => {
                setProperties(!properties);
                if (innerWidth <= 980) setOutline(false);
              }}
            >
              <SlidersHorizontal />
              Properties
            </button>
          </div>
        )}

        <button
          aria-label="Undo"
          title="Undo (Ctrl or ⌘ Z)"
          disabled={busy || !undo.current.length}
          onClick={() => travel(true)}
        >
          <Undo2 />
        </button>
        <button
          aria-label="Redo"
          title="Redo (Ctrl or ⌘ Shift Z)"
          disabled={busy || !redo.current.length}
          onClick={() => travel(false)}
        >
          <Redo2 />
        </button>
        <button
          disabled={busy}
          aria-label={`${providers[provider].name} key`}
          title={`${providers[provider].name} settings`}
          onClick={settings}
        >
          <KeyRound />
        </button>
        <button
          disabled={busy}
          className="editMode"
          onClick={() => {
            setEdit(!edit);
            setProperties(!edit && matchMedia("(min-width:981px)").matches);
            setOutline(false);
          }}
        >
          {edit ? (
            <>
              <Check />
              Done
            </>
          ) : (
            <>
              <Pencil />
              Edit
            </>
          )}
        </button>
        <button
          className="primary"
          aria-label="Download HTML"
          onClick={() =>
            download(latest.current).catch(() => setError("Download failed."))
          }
        >
          <Download />
          <span>Export HTML</span>
        </button>
      </div>
      {error && (
        <div role="alert">
          {error}{" "}
          <button aria-label="Dismiss" onClick={() => setError("")}>
            <X />
          </button>
        </div>
      )}
      <div className="frame">
        {outline && (
          <aside className="outline">
            <strong>Outline</strong>
            <button
              aria-current={!section}
              disabled={busy}
              onClick={() => focusStep()}
            >
              {plan.title}
            </button>
            {plan.steps.map((step, i) => (
              <button
                key={step.id}
                disabled={busy}
                aria-current={i === index}
                onClick={() => focusStep(step.id)}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                {step.title}
              </button>
            ))}
          </aside>
        )}
        <div className="stage" ref={stage}>
          <Paper
            plan={plan}
            change={change}
            onReminders={(items) =>
              change((p) => {
                p.reminders = items;
              })
            }
            onCheck={(i, j) =>
              change((p) => {
                const t = p.steps[i].tasks[j];
                t.done = !t.done;
              })
            }
            edit={
              edit
                ? {
                    locked: busy,
                    target: current,
                    select,
                    commit: (t, value) => change((p) => write(p, t, value)),
                  }
                : undefined
            }
          />
        </div>
        {properties && (
          <aside className="properties">
            <strong>Appearance</strong>
            <Themes
              plan={plan}
              value={plan.theme}
              disabled={busy}
              choose={(v) => change((p) => (p.theme = v))}
            />
            {(["layout", "font", "density", "accent"] as const).map((k) => (
              <label key={k}>
                {k}
                <select
                  disabled={busy}
                  value={plan[k]}
                  onChange={(e) =>
                    change((p) => Object.assign(p, { [k]: e.target.value }))
                  }
                >
                  {{
                    layout: Object.keys(formats),
                    font: ["default", "serif", "sans", "mono"],
                    density: ["compact", "comfortable", "spacious"],
                    accent: ["default", "blue", "rose", "green"],
                  }[k].map((v) => (
                    <option key={v} value={v}>
                      {k === "layout" ? formats[v as keyof typeof formats] : v}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <strong className="selectionHeading">Selection</strong>
            <small>{scope}</small>
            {commands}
          </aside>
        )}
      </div>
      {edit && (
        <form
          className="revision"
          onSubmit={(e) => {
            e.preventDefault();
            revise();
          }}
        >
          <small title={scope} aria-live="polite">
            {providers[provider].name} · {busy ? "Revising" : "Selected"} ·{" "}
            {scope}
          </small>
          <div className="row">
            <input
              maxLength={2000}
              aria-label="Revision instruction"
              disabled={busy}
              placeholder="Describe a change to this text…"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
            {busy ? (
              <button type="button" onClick={() => controller.current?.abort()}>
                Stop
              </button>
            ) : (
              <button className="primary" disabled={!prompt.trim()}>
                <Sparkles />
                Revise
              </button>
            )}
          </div>
        </form>
      )}
    </main>
  );
}
