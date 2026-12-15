"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Presentation,
  Route,
  ChevronDown,
} from "lucide-react";
import { createRoadmap, kinds, samples, type Roadmap } from "../src/roadmap";
import { themeCatalog, themeSchema } from "../src/domain/themes";
import { Paper, paperStyle } from "./create/paper";
import { palettes } from "./create/presets";
import { Bird } from "./brand";

const demos = [
  { id: "garden", theme: "field-notebook", icon: Route },
  { id: "study", theme: "sage-planner", icon: BookOpen },
  { id: "presentation", theme: "stage-gold", icon: Presentation },
] as const;

export function Showcase() {
  const [documents, setDocuments] = useState<Roadmap[]>([]);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    setDocuments(
      samples.map((sample, i) => ({
        ...createRoadmap(sample),
        theme: demos[i].theme,
      })),
    );
  }, []);
  const plan = documents[index];
  function change(mutate: (draft: Roadmap) => void) {
    setDocuments((current) =>
      current.map((doc, i) => {
        if (i !== index) return doc;
        const copy = structuredClone(doc);
        mutate(copy);
        return copy;
      }),
    );
  }
  return (
    <section className="window" id="showcase" aria-label="Interactive examples">
      <style>{paperStyle}</style>
      <div className="garden" aria-hidden="true" />
      <Bird />
      <div className="bar">
        <div aria-hidden="true" className="lights">
          <i />
          <i />
          <i />
        </div>
        <div role="group" className="demoTabs" aria-label="Example type">
          {demos.map(({ id, icon: Icon }, i) => (
            <button
              key={id}
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
            >
              <Icon />
              {kinds[samples[i].kind]}
            </button>
          ))}
        </div>
        {plan && (
          <Link
            className="openDemo"
            href={"/create?example=" + demos[index].id + "&demo=1"}
            onClick={() => {
              try {
                sessionStorage.setItem("timelines:demo", JSON.stringify(plan));
              } catch {
                /* The example URL also works without storage. */
              }
            }}
          >
            Open example <ArrowUpRight size={16} />
          </Link>
        )}
      </div>
      {plan && (
        <>
          <div className="demoPage" key={plan.id}>
            <Paper
              plan={plan}
              change={change}
              onCheck={(i, j) =>
                change((p) => {
                  const task = p.steps[i].tasks[j];
                  task.done = !task.done;
                })
              }
              onReminders={(items) =>
                change((p) => {
                  p.reminders = items;
                })
              }
            />
          </div>
          <div className="demoThemes">
            <label>
              <span style={{ background: palettes[plan.theme][2] }} />
              {themeCatalog[plan.theme].name}
              <ChevronDown size={15} />
              <select
                value={plan.theme}
                aria-label="Example theme"
                onChange={(e) => {
                  const theme = themeSchema.parse(e.target.value);
                  change((p) => {
                    p.theme = theme;
                  });
                }}
              >
                {themeSchema.options.map((t) => (
                  <option key={t} value={t}>
                    {themeCatalog[t].name}
                  </option>
                ))}
              </select>
            </label>
            <small>Try all nine themes. No key needed.</small>
          </div>
        </>
      )}
    </section>
  );
}
