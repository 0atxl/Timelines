import type { DocumentTheme } from "../../src/domain/themes";
export const palettes: Record<DocumentTheme, [string, string, string, string]> =
  {
    "field-notebook": [
      "#faf8f3",
      "#1c293a",
      "#a8412f",
      "'Instrument Sans Variable',Arial,sans-serif",
    ],
    "retro-poster": [
      "#f8efd9",
      "#482321",
      "#ac351e",
      "'Newsreader Variable',Georgia,serif",
    ],
    mono: [
      "#ffffff",
      "#202020",
      "#37373c",
      "'Instrument Sans Variable',Arial,sans-serif",
    ],
    "signal-red": [
      "#ffffff",
      "#221f21",
      "#ca2721",
      "'Instrument Sans Variable',Arial,sans-serif",
    ],
    "playful-minimal": [
      "#fffdfa",
      "#3b2541",
      "#992f61",
      "'Instrument Sans Variable',Arial,sans-serif",
    ],
    "sage-planner": [
      "#f5f7f1",
      "#22372e",
      "#2a654e",
      "'Newsreader Variable',Georgia,serif",
    ],
    "violet-minimal": [
      "#fdfcff",
      "#302850",
      "#6448ac",
      "'Instrument Sans Variable',Arial,sans-serif",
    ],
    "stage-gold": [
      "#191d27",
      "#fff9ed",
      "#ffce79",
      "'Newsreader Variable',Georgia,serif",
    ],
    "cobalt-minimal": [
      "#ffffff",
      "#0a2749",
      "#105cc8",
      "'Instrument Sans Variable',Arial,sans-serif",
    ],
  };

export function Motif({ theme }: { theme: DocumentTheme }) {
  let art;
  switch (theme) {
    case "retro-poster":
      art = (
        <>
          <circle cx="80" cy="60" r="54" fill="#eda333" />
          {[53, 65, 77, 89, 101, 113].map((y, i) => (
            <path
              key={y}
              d={`M12 ${y}h136`}
              stroke="var(--page)"
              strokeWidth={i + 2}
            />
          ))}
          <path d="M0 114 47 66 81 94 111 58 160 114Z" fill="currentColor" />
          <path d="M0 114 40 88 78 104 136 79 160 106V114Z" fill="var(--ink)" />
        </>
      );
      break;
    case "playful-minimal":
      art = (
        <g stroke="var(--ink)" strokeWidth="3.5" strokeLinejoin="round">
          <path fill="#99dbc3" d="M8 108V60a40 40 0 0180 0v48Z" />
          <path fill="#ff8059" d="m75 110 40-79 40 79Z" />
          <circle cx="81" cy="48" r="39" fill="#ffcf51" />
          <path
            fill="none"
            strokeLinecap="round"
            d="M73 32v7m18-7v7M64 52q18 25 36-1"
          />
        </g>
      );
      break;
    case "sage-planner":
      art = (
        <g fill="currentColor">
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            d="M26 116Q90 99 123 17"
          />
          <path d="M53 103Q8 89 23 44Q58 65 53 103M84 77Q51 57 69 12Q92 41 84 77M109 44Q109 7 147 5Q138 36 109 44" />
          <path
            opacity=".6"
            d="M49 104Q87 81 122 105Q85 126 49 104M88 72Q118 38 155 56Q128 82 88 72"
          />
        </g>
      );
      break;
    case "cobalt-minimal":
      art = Array.from({ length: 8 }, (_, i) => (
        <rect
          key={i}
          x={12 + i * 8}
          y={9 + i * 4}
          width="81"
          height="76"
          rx="7"
          fill="var(--page)"
          stroke="currentColor"
          strokeWidth="2.5"
          transform="rotate(-10 80 60)"
        />
      ));
      break;
    default:
      return null;
  }
  return (
    <svg aria-hidden="true" className="motif" viewBox="0 0 160 120">
      {art}
    </svg>
  );
}

export const presetStyle = `
.paper[data-theme=field-notebook] {
 .cover{border-bottom:1px solid var(--rule)}
 .meter{margin-bottom:0;height:3px}
 .meta{color:var(--highlight)}
 .task{border-bottom:1px solid var(--rule)}
}
.paper[data-theme=retro-poster] {
 .cover{padding:4%;border:3px solid;box-shadow:5px 5px var(--ink);background:radial-gradient(#80390c1a 1px, transparent 1.2px) 0 0/5px 5px}
 .cover .meta{border-bottom:2px solid;padding-bottom:10px}
 h1{font-weight:900;text-transform:uppercase;font-size:clamp(26px,6.5cqw,48px);text-shadow:2px 2px #eab553}
 .meter{margin:0;background:#e8c48b;height:7px}
 li{border:2px solid;padding:20px;box-shadow:4px 4px var(--ink)}
 li .meta{display:inline-block;background:var(--highlight);color:white;padding:4px 10px;max-width:100%}
 li:nth-child(even) .meta{background:var(--ink)}
}
.paper[data-theme=mono] {
 .cover{border-top:7px solid;padding-top:12px}
 h1{font-size:clamp(30px,7cqw,54px);letter-spacing:-.065em}
 .meter{height:11px;mask:repeating-linear-gradient(to right, black 0 5px,transparent 5px 8px)}
 li{border-top:1px solid;padding-top:15px}
 .number{display:block;font:600 15px monospace;margin-bottom:12px}
 .number:before{content:"["}.number:after{content:"]"}
 .task{border-top:1px dotted var(--rule)}
}
.paper[data-theme=signal-red] {
 .cover{border-top:12px solid var(--highlight);padding-top:13px}
 h1{font-weight:900;letter-spacing:-.065em;font-size:clamp(36px,10cqw,78px);line-height:.98}
 .mast p{max-width:45ch;font-weight:500}
 .meter{height:2px;background:var(--ink)}
 li{border-top:0;padding-top:0}
 .number{display:block;color:var(--highlight);font:900 clamp(42px,10cqw,80px)/1 Arial;letter-spacing:-.08em;margin-bottom:10px}
 h2{font-weight:800}
 .task{border-top:1px solid var(--rule)}
}
.paper[data-theme=playful-minimal] {
 h1,h2{font-weight:800;letter-spacing:-.05em}
 .meter{border:2px solid var(--ink);border-radius:12px;height:12px;overflow:hidden;background:#fff}
 li{border:2px solid;box-shadow:3px 4px var(--ink);border-radius:24px;padding:20px;background:#fff4ca}
 li:nth-child(3n+2){background:#dbf5eb}
 li:nth-child(3n){background:#ffe3da}
 li .meta{color:var(--ink);letter-spacing:.04em}
}
.paper[data-theme=sage-planner] {
 .cover{padding:5%;background:var(--wash);border-radius:26px 26px 6px 6px}
 .meter{margin:0;height:6px;border-radius:6px;overflow:hidden}
 h1{font-style:italic;font-weight:500}
 li{background:#fffefa;border:1px solid var(--rule);padding:20px;border-radius:6px 6px 22px 6px}
 .task{border-bottom:1px solid var(--rule);padding:10px 0}
}
.paper[data-theme=violet-minimal] {
 .cover{text-align:center;padding:5%;background:linear-gradient(165deg,var(--wash),var(--page));border-radius:18px}
 h1{font-weight:450;line-height:1.15}
 .mast p{max-width:48ch;margin:16px auto}
 .meter{height:8px;border-radius:8px;overflow:hidden;margin:18px auto 0;width:65%}
 li{border:0;background:transparent;padding:0}
 .phaseTasks{border-radius:15px;background:var(--wash);padding:10px 18px}
 .topic+.topic{border-top:1px solid var(--rule)}
}
.paper[data-theme=stage-gold] {
 .cover{background:radial-gradient(ellipse at 50% -40%,#ffcf783b,transparent 68%),#141621;text-align:center;padding:6%;border:1px solid var(--rule)}
 .mast p{margin:18px auto;max-width:48ch;color:#ece5dc}
 h1{color:var(--highlight);font-weight:400}
 .meter{height:2px}
 li{border-top:1px solid var(--highlight);padding-top:22px}
 .meta{letter-spacing:.14em}
 .phaseTasks{padding-left:16px;border-left:2px solid var(--highlight)}
}
.paper[data-theme=cobalt-minimal] {
 .cover{padding:5%;background:var(--highlight);color:white}
 .cover .meta,.motif{color:white}
 .motif{--page:var(--highlight)}
 .meter{background:#ffffff55;margin:0}
 .meter i{background:white}
 h1{font-weight:700;line-height:1.03}
 li{border-top:0;border-left:4px solid var(--highlight);padding:12px 18px;background:var(--wash)}
 .phaseTasks{background:var(--page);padding:8px 14px}
}
@container(min-width:540px){
 .paper:is([data-theme=mono],[data-theme=sage-planner],[data-theme=cobalt-minimal])[data-format=project] li{
 display:grid;grid-template-columns:2fr 3fr;gap:0 6%;align-items:start}
 .paper[data-theme=mono][data-format=project] .number{grid-column:1/-1}
 .paper[data-theme=signal-red]:not([data-format=study]) li{display:grid;grid-template-columns:20% 1fr}
 .paper[data-theme=signal-red] .number{grid-row:span 2}
 .paper[data-theme=stage-gold]:not([data-format=study]) li{display:grid;grid-template-columns:1fr 1fr;gap:6%;align-items:center}
 .paper[data-theme=violet-minimal][data-format=project] li{display:grid;grid-template-columns:19% 1fr;gap:0 3%}
 .paper[data-theme=violet-minimal][data-format=project] .sectionCopy{display:contents}
 .paper[data-theme=violet-minimal][data-format=project] li .meta{grid-row:span 3;align-self:start;padding-top:10px}
}
@container(max-width:420px){
 .paper .mast{display:block}
 .paper .mast .motif{display:block;width:88px;margin:0 auto 14px}
 .paper .meta{font-size:11px;letter-spacing:.04em;flex-wrap:wrap;gap:5px}
}
`;
