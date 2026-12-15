# Timelines V2

Run `npm ci` and `npm run dev`. Open http://127.0.0.1:3210/create to create a document or explore the three editable examples without a key.

## Deploy to Vercel

[Import the GitHub repository](https://vercel.com/new/import?s=https%3A%2F%2Fgithub.com%2F0atxl%2FTimelines) for automatic deployments from this repository. The V2 app lives on **redesign/v2** at the repository root. The default branch master contains the earlier app. In Vercel, set Settings → Environments → Production → Branch Tracking to `redesign/v2`. If Vercel built master during import, create a deployment from the latest V2 commit and verify its branch before sharing the URL.

Use the Next.js preset, Node.js 24 and the default build settings with Fluid compute. No Gemini environment variable is needed. Each visitor supplies a key. Keep uploads under 4 MB on Vercel to allow room for the rest of the request within the default 4.5 MB function payload limit.

### Optional GitHub Actions deployment

The Vercel workflow runs a production build on pushes to `redesign/v2`. Leave `VERCEL_TARGET` unset when using Vercel's automatic Git deployments to avoid duplicate deployments.

To deploy from Actions instead, link a Vercel project and add repository secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`. Get the IDs from the linked project's `.vercel/project.json`. Set the repository variable `VERCEL_TARGET` to `preview` or `production` to deploy on each V2 push. Keep credentials out of source control.

## Create

- Select Auto, Roadmap, Study plan or Presentation and a visual theme. Auto asks Gemini to infer the type from the brief and file.
- Enter up to 8,000 characters and optionally drop one Markdown, text or text-based PDF file. Limits are 5 MB, 20 PDF pages and 24,000 extracted characters.
- Add a Gemini key for generation and AI revisions. The key stays in page memory. The app sends it through the local server to Google with the brief and extracted file text, or the selected text, instruction and document context. Gemini 3.5 Flash-Lite gets one correction attempt for malformed output. Project quotas and billing apply.
- The last twelve saved documents stay in local browser storage. Older roadmap records open with the original default settings.

### Generation

Ordinary briefs use one Gemini request. Explicit counts in the brief such as “12 slides”, “15 milestones” or “10-week study plan” use up to three sequential requests, each producing at most seven sections. Each batch receives the full brief, extracted source and earlier section titles. The first batch owns the document summary and shared fields. One extra correction request is available across the entire document. A quota error stops generation. Only complete documents are saved.

The loader reports the current operation and section range. Its animation follows the selected theme and respects reduced motion. Stop generation cancels future work and keeps the brief and attachment. Already submitted requests can still count against the project's quota.

## View and edit

Click Edit, then select text on the document. Text saves when focus leaves the field. Escape cancels an uncommitted field change. The revision bar acts on the selected field. Properties controls layout, font, density, accent, theme and selected content. Select a task to reorder it, or a heading to reorder its section. Outline jumps between sections. Undo and redo track up to forty changes while the document is open.

Export HTML creates a self-contained interactive snapshot. Progress in the file starts at the exported state. Further offline changes last for that viewing session.

## Themes

Choose a theme in Create to see the example for the selected document type. In Edit, open Properties and click the current theme to preview all nine with your own text, layout, accent and font. Choosing a theme preserves your edits and progress. Use Undo to revert it.

Field Notebook uses a gridded trail, Retro Poster uses framed print panels, Mono uses indexed rows and Signal Red highlights sequence numbers. Playful Minimal groups tasks in pastel blocks. Sage Planner uses ruled checklists. Violet Minimal separates labels and actions. Stage Gold pairs dark panels with gold type. Cobalt Minimal pairs a blue cover with inset task lists. The same styles and inline illustrations ship in standalone HTML.

With Trail layout and any of the first five themes, View and standalone HTML have a checklist tab at the right edge. Hover to peek, click or tap to pin it, and press Escape to close. Linked tasks update phase progress. Up to 20 personal reminders are tracked separately and saved with the document. Choose a numbered stop to reveal a phase. Edit keeps phases expanded. Narrow screens display a vertical route and reduced motion disables the entry animation.

### Study plans and presentation prep

- Open [/create?example=study](/create?example=study) for the three-day ink workshop. Its sample target is the third day. In Planner layout, set a target date and edit the subject below each task. Matching subject names share an average. Unrated topics stay out of the average. Completion is separate. Click the selected rating to clear it.
- Open [/create?example=presentation](/create?example=presentation) for a ten-minute talk. In Slides layout, edit the slot and individual slide lengths in whole minutes (1–240), speaker cues, opening and closing lines, and up to 12 questions. Missing slide timings are flagged. Stop a rehearsal to log the elapsed time against the slot. The latest 30 completed runs stay with the document. A running timer lasts until you close the document or switch layouts.
- Theme changes preserve these fields. The checklist tab also works in Planner and Slides. Downloaded files include the saved state. Changes made in an exported file last for the current viewing session.

## Scope and remaining work

Phases 2 and 3 share a validated ordered-section model, limited to twenty sections and eight tasks per section. Presentations are preparation documents. Live Gemini output, PDF quality and deployment remain unverified.

4. Review coverage of longer schedules and presentations on real briefs.
5. Evaluate Gemini on representative briefs and attachments for factual accuracy, coverage, latency and correction effort.
6. Review theme fidelity with longer documents as the section library grows.
7. Review accessibility and storage, and verify the deployed app.
