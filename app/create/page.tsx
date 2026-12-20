"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowUp,
  KeyRound,
  Paperclip,
  X,
  ChevronDown,
  BookOpen,
  Route,
  Presentation,
  WandSparkles,
  Plus,
} from "lucide-react";
import { Bird, Brand } from "../brand";
import {
  createRoadmap,
  roadmapSchema,
  kinds,
  samples,
  type Kind,
  type Roadmap,
} from "../../src/roadmap";
import {
  MAX_ATTACHMENT_BYTES,
  MAX_ATTACHMENT_MB,
} from "../../src/domain/attachments";
import type { DocumentTheme } from "../../src/domain/themes";
import { Paper, paperStyle } from "./paper";
import { Workspace } from "./editor";
import { Themes } from "./themes";
import { Generating, readGeneration } from "./generating";
import "./studio.css";

const sampleThemes: DocumentTheme[] = [
  "field-notebook",
  "sage-planner",
  "stage-gold",
];
const storage = "timelines:v2:roadmaps:1";
export default function Create() {
  const [plan, setPlan] = useState<Roadmap | null>(null);
  const [recent, setRecent] = useState<Roadmap[]>([]);
  const [kind, setKind] = useState<Kind | "auto">("auto");
  const [theme, setTheme] = useState<DocumentTheme>("field-notebook");
  const pickedTheme = useRef(false);
  const [examples, setExamples] = useState<Roadmap[]>([]);
  const [drag, setDrag] = useState(false);
  const [draftKey, setDraftKey] = useState("");
  function settings() {
    setDraftKey(key);
    dialog.current?.showModal();
  }
  function attach(files: FileList | null) {
    if (!files?.length || busy) return;
    const item = files[0];
    if (
      files.length !== 1 ||
      !item.size ||
      item.size > MAX_ATTACHMENT_BYTES ||
      !/[.](pdf|md|markdown|txt)$/i.test(item.name)
    ) {
      setError(
        `Choose one non-empty PDF, Markdown or text file up to ${MAX_ATTACHMENT_MB} MB.`,
      );
      return;
    }
    setFile(item);
    setError("");
  }
  const [key, setKey] = useState("");
  const [brief, setBrief] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const writable = useRef(false);
  const request = useRef<AbortController | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const attachment = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setExamples(
      samples.map((sample, i) => ({
        ...createRoadmap(sample),
        theme: sampleThemes[i],
      })),
    );
    try {
      setRecent(
        roadmapSchema
          .array()
          .parse(JSON.parse(localStorage.getItem(storage) ?? "[]")),
      );
      writable.current = true;
    } catch {
      setWarning(
        "Can’t read local documents. Saving is paused. Download your work before leaving.",
      );
    }
    const query = new URLSearchParams(location.search);
    const requested = query.get("example");
    if (requested !== null) {
      const index =
        requested === "study" ? 1 : requested === "presentation" ? 2 : 0;
      let demo: Roadmap | undefined;
      if (query.has("demo")) {
        try {
          const parsed = roadmapSchema.safeParse(
            JSON.parse(sessionStorage.getItem("timelines:demo") ?? "null"),
          );
          if (parsed.success && parsed.data.kind === samples[index].kind)
            demo = parsed.data;
          sessionStorage.removeItem("timelines:demo");
        } catch {
          /* Fall back to the built-in example. */
        }
      }
      setPlan(
        demo ?? {
          ...createRoadmap(samples[index]),
          theme: sampleThemes[index],
        },
      );
      history.replaceState(null, "", "/create");
    }
    return () => request.current?.abort();
  }, []);

  function open(value: Roadmap | null) {
    setError("");
    setPlan(value);
    window.scrollTo(0, 0);
  }

  function save(value: Roadmap) {
    setPlan(value);
    const list = [value, ...recent.filter((p) => p.id !== value.id)].slice(
      0,
      12,
    );
    setRecent(list);
    if (writable.current) {
      try {
        localStorage.setItem(storage, JSON.stringify(list));
        setWarning("");
      } catch {
        setWarning(
          "Local storage is full or unavailable. Download your work before leaving.",
        );
      }
    }
  }

  async function generate(event: FormEvent) {
    event.preventDefault();
    if ((!brief.trim() && !file) || request.current) return;
    if (!key.trim()) {
      settings();
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setProgress("Preparing your brief…");
    setBusy(true);
    setError("");
    const form = new FormData();
    form.set("brief", brief);
    form.set("theme", theme);
    form.set("kind", kind);
    form.set("key", key.trim());
    if (file) form.set("file", file);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { Accept: "application/x-ndjson" },
        body: form,
        signal: controller.signal,
      });
      const data = await readGeneration(response, setProgress);
      if (controller.signal.aborted) return;
      if (!response.ok || data.error) {
        setError(data.error ?? "Generation failed. Your brief is still here.");
        return;
      }
      save(roadmapSchema.parse(data));
      setFile(null);
      setBrief("");
    } catch {
      setError(
        controller.signal.aborted
          ? "Generation stopped. Your brief is here."
          : "Unable to load a valid document. Please try again.",
      );
    } finally {
      setBusy(false);
      request.current = null;
    }
  }

  const Icon = {
    auto: WandSparkles,
    project: Route,
    study: BookOpen,
    presentation: Presentation,
  }[kind];
  function gallery(title: string, list: Roadmap[], sample = false) {
    return (
      <section className="gallery">
        <div className="row">
          <h2>{title}</h2>
          <small>{sample ? "No key needed" : "Last 12 on this browser"}</small>
        </div>
        <div className="cards">
          {list.map((doc, i) => (
            <button
              disabled={busy}
              key={doc.id}
              aria-label={"Open " + doc.title}
              onClick={() =>
                open(
                  sample
                    ? { ...createRoadmap(samples[i]), theme: doc.theme }
                    : doc,
                )
              }
            >
              <div className="mini" aria-hidden="true" inert>
                <Paper plan={doc} preview />
              </div>
              <strong>{doc.title}</strong>
              <small>{kinds[doc.kind]}</small>
            </button>
          ))}
        </div>
      </section>
    );
  }
  return (
    <>
      <style>{paperStyle}</style>
      {warning && <p role="alert">{warning}</p>}
      {plan ? (
        <Workspace
          plan={plan}
          save={save}
          close={() => open(null)}
          status={
            recent.some((p) => p.id === plan.id)
              ? warning
                ? "Unsaved"
                : "Saved locally"
              : "Example"
          }
          apiKey={key}
          settings={settings}
        />
      ) : (
        <main className="studio">
          <header>
            <Brand />
            <button disabled={busy} onClick={settings}>
              <KeyRound />
              {key ? "Key added" : "Gemini key"}
            </button>
          </header>
          {busy ? (
            <Generating
              theme={theme}
              status={progress}
              stop={() => request.current?.abort()}
            />
          ) : (
            <>
              <section className="start">
                <Bird />
                <h1>
                  What are you <em>planning?</em>
                </h1>
                <p>
                  Bring a brief or a file. Leave with a document you can edit
                  and keep.
                </p>
                <form
                  className={"composer" + (drag ? " dragging" : "")}
                  onSubmit={generate}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (!busy) setDrag(true);
                  }}
                  onDragLeave={(e) => {
                    if (
                      !(e.relatedTarget instanceof Node) ||
                      !e.currentTarget.contains(e.relatedTarget)
                    )
                      setDrag(false);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDrag(false);
                    attach(e.dataTransfer.files);
                  }}
                >
                  <textarea
                    aria-label="Your brief"
                    maxLength={8000}
                    disabled={busy}
                    value={brief}
                    onChange={(e) => setBrief(e.target.value)}
                    onKeyDown={(e) => {
                      if (
                        (e.ctrlKey || e.metaKey) &&
                        e.key === "Enter" &&
                        !e.nativeEvent.isComposing
                      ) {
                        e.preventDefault();
                        e.currentTarget.form?.requestSubmit();
                      }
                    }}
                    placeholder={
                      drag
                        ? "Drop your file here"
                        : "I have three weeks to launch a community garden…"
                    }
                  />
                  <input
                    hidden
                    ref={attachment}
                    type="file"
                    accept=".pdf,.md,.markdown,.txt"
                    onChange={(e) => {
                      attach(e.target.files);
                      e.target.value = "";
                    }}
                  />
                  {file && (
                    <button
                      type="button"
                      className="remove"
                      disabled={busy}
                      onClick={() => setFile(null)}
                      aria-label={"Remove " + file.name}
                    >
                      <Paperclip />
                      {file.name}
                      <X />
                    </button>
                  )}
                  <div className="composeActions">
                    <button
                      type="button"
                      className="upload"
                      disabled={busy}
                      title="Attach a document"
                      aria-label="Attach file"
                      onClick={() => attachment.current?.click()}
                    >
                      <Plus />
                    </button>
                    <label className="kind">
                      <Icon />
                      {kind === "auto" ? "Auto" : kinds[kind]}
                      <ChevronDown />
                      <select
                        aria-label="Document type"
                        value={kind}
                        disabled={busy}
                        onChange={(e) => {
                          const next = e.target.value as Kind | "auto";
                          setKind(next);
                          if (!pickedTheme.current)
                            setTheme(
                              next === "study"
                                ? "sage-planner"
                                : next === "presentation"
                                  ? "stage-gold"
                                  : "field-notebook",
                            );
                        }}
                      >
                        <option value="auto">Auto</option>
                        {Object.entries(kinds).map(([v, name]) => (
                          <option key={v} value={v}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <Themes
                      plan={
                        examples.find((doc) => doc.kind === kind) ?? examples[0]
                      }
                      value={theme}
                      choose={(choice) => {
                        pickedTheme.current = true;
                        setTheme(choice);
                      }}
                      disabled={busy}
                    />
                    <button
                      className="primary"
                      disabled={!brief.trim() && !file}
                    >
                      Generate <ArrowUp />
                    </button>
                  </div>
                </form>
                <small>
                  Drop a PDF, Markdown or text file up to {MAX_ATTACHMENT_MB} MB · Gemini 3.5
                  Flash-Lite
                </small>
                {error && <p role="alert">{error}</p>}
              </section>
              {recent.length > 0 && gallery("Recent documents", recent)}
              {gallery("Explore examples", examples, true)}
            </>
          )}
        </main>
      )}
      <dialog
        ref={dialog}
        aria-label="Gemini key settings"
        onClose={() => setDraftKey("")}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setKey(draftKey.trim());
            dialog.current?.close();
          }}
        >
          <div className="row">
            <strong>Gemini API key</strong>
            <button
              type="button"
              aria-label="Close"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          <p>
            Your key stays in memory until you leave or refresh. Requests go
            through Timelines to Google with your brief and extracted file text,
            or your selected text and its context.
          </p>
          <input
            type="password"
            aria-label="Gemini API key"
            autoComplete="off"
            maxLength={256}
            value={draftKey}
            onChange={(e) => setDraftKey(e.target.value)}
            placeholder="Paste your key"
          />
          <p>
            Use a free-tier project to avoid charges. Google’s limits and
            billing apply.
          </p>
          <div className="row">
            <a
              href="https://aistudio.google.com/api-keys"
              target="_blank"
              rel="noreferrer"
            >
              Get a key
            </a>
            {key && (
              <button
                type="button"
                onClick={() => {
                  setKey("");
                  dialog.current?.close();
                }}
              >
                Clear
              </button>
            )}
            <button className="primary" disabled={!draftKey.trim()}>
              Use key
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
