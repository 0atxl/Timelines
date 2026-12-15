import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  FileCode,
  FileText,
  NotebookPen,
} from "lucide-react";
import { Bird, Brand } from "./brand";

export default function Landing() {
  return (
    <main className="landing">
      <section className="day">
        <nav>
          <Brand />
          <a href="#showcase">Showcase</a>
          <a href="#how">How it works</a>
          <Link href="/create" className="btn primary">
            Start creating <ArrowUpRight size={17} />
          </Link>
        </nav>
        <div className="intro">
          <h1>
            Turn messy notes
            <br />
            into <em>living timelines.</em>
          </h1>
          <p>
            Your notes become interactive roadmaps
            <br /> you can edit, download, and keep.
          </p>
          <div className="actions">
            <Link className="btn" href="/create">
              Start creating <ArrowRight size={18} />
            </Link>
            <Link className="btn ghost" href="/create?example=garden">
              Try an example
            </Link>
          </div>
        </div>
        <div aria-hidden="true" className="trail">
          <FileText />
          <NotebookPen />
          <FileCode />
        </div>
        <div aria-hidden="true" className="flight" />
        <div className="window" id="showcase">
          <div className="garden" aria-hidden="true" />
          <Bird />
          <div className="bar">
            <i />
            <i />
            <i />
          </div>
          <div className="preview">
            <h2>The Space Race</h2>
            <em>1957 — 1969</em>
            <div className="events">
              {[
                [
                  "1957",
                  "Sputnik 1",
                  "The first artificial satellite reaches Earth orbit.",
                ],
                [
                  "1961",
                  "First human in space",
                  "Yuri Gagarin orbits Earth aboard Vostok 1.",
                ],
                [
                  "1969",
                  "Moon landing",
                  "Apollo 11 lands in the Sea of Tranquility.",
                ],
              ].map(([year, title, note]) => (
                <details key={year}>
                  <summary>
                    {year} · {title}
                  </summary>
                  <p>{note}</p>
                </details>
              ))}
            </div>
            <small>Choose a milestone to explore</small>
          </div>
        </div>
      </section>
      <section id="how">
        <h2>From a rough brief to a plan</h2>
        <div>
          {[
            [
              "Bring your notes",
              "Paste a brief or attach a PDF, Markdown or text file. Use your own Gemini key.",
            ],
            [
              "Shape the roadmap",
              "Reorder milestones, refine the tasks and check them off as you go.",
            ],
            [
              "Keep your work",
              "Download one interactive HTML file. Open it offline in any modern browser.",
            ],
          ].map(([title, copy], i) => (
            <div key={title}>
              <b>0{i + 1}</b>
              <h3>{title}</h3>
              <p>{copy}</p>
            </div>
          ))}
        </div>
      </section>
      <footer>
        <div className="garden" aria-hidden="true" />
        <h2>Where will you start?</h2>
        <Link className="btn" href="/create">
          Create a roadmap <ArrowRight size={18} />
        </Link>
      </footer>
    </main>
  );
}
