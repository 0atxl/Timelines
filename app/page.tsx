import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  FileCode,
  FileText,
  NotebookPen,
  FileDown,
  ListTree,
  Sparkles,
} from "lucide-react";
import { Brand } from "./brand";
import { Showcase } from "./showcase";

export default function Landing() {
  return (
    <main className="landing">
      <section className="day">
        <div className="skyline">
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
              Turn a brief or PDF into an interactive roadmap, study plan or
              talk.
              <br />
              Edit it here, then take it with you as a single HTML file.
            </p>
            <div className="actions">
              <Link className="btn" href="/create">
                Start creating <ArrowRight size={18} />
              </Link>
              <a className="btn ghost" href="#showcase">
                Try an example
              </a>
            </div>
          </div>
          <div aria-hidden="true" className="trail">
            <FileText />
            <NotebookPen />
            <FileCode />
          </div>
          <div aria-hidden="true" className="flight" />
        </div>
        <Showcase />
      </section>
      <section id="how">
        <h2>
          From rough notes to <em>your own HTML.</em>
        </h2>
        <div>
          {[
            {
              icon: NotebookPen,
              title: "Bring your notes",
              copy: "Paste a brief or attach a PDF, Markdown or text file. Add your Gemini or Groq key to generate.",
            },
            {
              icon: ListTree,
              title: "Make it yours",
              copy: "Switch themes, rearrange sections and edit directly on the page. Ask AI to revise any selected passage.",
            },
            {
              icon: FileDown,
              title: "Take it offline",
              copy: "Download one HTML file. Open it in a browser to check off tasks, track study progress or rehearse a talk.",
            },
          ].map(({ icon: Icon, title, copy }) => (
            <div key={title}>
              <div className="sketch" aria-hidden="true">
                <Icon />
                <Sparkles />
              </div>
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
          Start creating <ArrowRight size={18} />
        </Link>
        <p>No account required · Bring your own Gemini or Groq key</p>
      </footer>
    </main>
  );
}
