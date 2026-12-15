export const practiceStyle = `
.paper:is([data-format=study],[data-format=presentation]){--sans:"Instrument Sans Variable",Arial,sans-serif;--inset:clamp(18px,5vw,54px);font:17px/1.5 var(--sans);padding:var(--inset);max-width:980px}
.paper:is([data-format=study],[data-format=presentation]) li{scroll-margin-top:64px}
.paper:is([data-format=study],[data-format=presentation]) li .meta{display:flex;align-items:center;flex-wrap:wrap;gap:9px}
.paper:is([data-format=study],[data-format=presentation]) .fold{margin-left:auto}
.paper .practice h2{font-size:clamp(25px,4cqw,34px);margin:var(--gap) 0 14px;letter-spacing:-.035em}
.paper .practice small,.paper .hint{font-size:14px;opacity:.84}
.paper .practiceField,.paper .minutes input,.paper .deadline input{font:500 16px/1.4 var(--sans);border:1px solid var(--rule);color:var(--ink);border-radius:7px;background:var(--page);padding:7px;max-width:100%}
.paper .practiceField{width:100%;field-sizing:content;resize:vertical;display:block;min-height:40px}
.paper .minutes,.paper .deadline label{display:flex;align-items:center;flex-wrap:wrap;gap:7px;letter-spacing:0;text-transform:none;font:550 14px var(--sans)}
.paper .minutes input{width:76px}
.paper .deadline{display:flex;align-items:baseline;flex-wrap:wrap;gap:8px 18px;margin-top:18px}
.paper .deadline strong{font:600 clamp(28px,5cqw,46px)/1.08 var(--heading);letter-spacing:-.04em;color:var(--highlight)}
.paper .deadline time{font-size:15px}
.paper .subjects,.paper .scriptLines{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,182px),1fr));gap:12px}
.paper .subjects>div,.paper .scriptLines>div{background:var(--wash);padding:16px;border-radius:10px}
.paper .subjects progress{display:block;width:100%;height:7px;border:none;accent-color:var(--highlight);margin:12px 0;background:var(--rule);border-radius:7px;overflow:hidden}
.paper .subjects progress::-webkit-progress-bar{background:transparent}
.paper .subjects progress::-webkit-progress-value{background:var(--highlight);transition:width .25s}
.paper[data-format=study] ol{display:block;margin-top:18px}
.paper[data-format=study] li+li{margin-top:calc(var(--gap)*.6)}
.paper[data-format=study] .topic+.topic{border-top:1px solid var(--rule)}
.paper[data-format=study] .task{border:none}
.paper .confidence{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 12px;margin-bottom:6px}
.paper .confidence small{color:var(--highlight);font-weight:600}
.paper .confidence>div{display:flex}
.paper .confidence button{border:0;padding:0;width:32px;height:36px;background:none;box-shadow:none;display:grid;place-items:center}
.paper .confidence button:before{content:"";width:14px;height:14px;border:1.5px solid var(--highlight);border-radius:50%;transition:scale .15s}
.paper .confidence button[data-filled=true]:before{background:var(--highlight)}
.paper .confidence button:hover:before{scale:1.22}
.paper .confidence button[aria-pressed=true]:before{outline:1px solid var(--highlight);outline-offset:2px}
.paper .topic,.paper .practice details,.paper .practice button{scroll-margin-top:84px}
@container(max-width:520px){
 .paper .subjects{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
 .paper .subjects>div{padding:12px}
 .paper .subjects small{font-size:13px}
 .paper .confidence button{width:34px;height:42px}
 .paper .meta:has(.fold){row-gap:8px}
}
.paper[data-theme=violet-minimal] .deadline{justify-content:center}
.paper[data-theme=violet-minimal] .deadline strong{font-size:clamp(34px,7cqw,64px);font-weight:550}
.paper[data-theme=violet-minimal] .subjects>div{background:none;border-left:3px solid var(--highlight);border-radius:0;padding:6px 16px}
.paper[data-theme=violet-minimal] .confidence button:before{border-radius:4px}
.paper[data-theme=sage-planner] .mast h1{font-style:normal;font-weight:520;line-height:1.04}
.paper[data-theme=sage-planner] .subjects>div{background:#fffefa;border:1px solid var(--rule)}
.paper[data-theme=sage-planner] .phaseTasks{border-top:1px solid var(--rule)}
.paper .timeSummary,.paper .rehearsal{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin:14px 0}
.paper .allocation{display:flex;border-radius:6px;overflow:hidden;background:var(--rule);margin-bottom:6px}
.paper .allocation div{background:var(--highlight);color:var(--page);text-align:center;line-height:32px;font-weight:650;border-right:2px solid var(--page)}
.paper .allocation div:nth-child(even){background:color-mix(in srgb,var(--highlight) 86%,var(--page))}
.paper .scriptLines{margin-top:22px;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr))}
.paper .scriptLines strong,.paper .cueLabel{display:block;font:600 12px/1.5 var(--sans);letter-spacing:.09em;text-transform:uppercase;color:var(--highlight);margin-bottom:8px}
.paper[data-format=presentation] li h2{font-size:clamp(24px,4cqw,36px);line-height:1.13}
.paper[data-format=presentation] li{padding-block:20px}
.paper[data-format=presentation] li+li{margin-top:0}
.paper[data-format=presentation][data-theme=cobalt-minimal] li+li{margin-top:16px}
.paper[data-theme=stage-gold] .mast h1{font-weight:540;line-height:1.06}
.paper[data-theme=stage-gold] .scriptLines>div{border:1px solid var(--rule);font:450 22px/1.36 var(--heading)}
.paper[data-theme=cobalt-minimal] .mast h1{font-weight:650;letter-spacing:-.04em}
.paper .practice button{font:600 15px var(--sans);color:var(--page);background:var(--highlight);border:0;padding:11px 18px;cursor:pointer;border-radius:22px;transition:transform .18s}
.paper .practice button:hover{transform:translateY(-2px)}
.paper .rehearsal{padding:20px;border:1px solid var(--rule);border-radius:12px}
.paper .rehearsal output{font:550 clamp(32px,7cqw,60px)/1 var(--sans);font-variant-numeric:tabular-nums;letter-spacing:-.04em}
.paper .practice details,.paper .question,.paper .runLog>div{padding:14px 0;border-top:1px solid var(--rule)}
.paper .practice summary{font-weight:600;cursor:pointer}
.paper .question textarea{margin-bottom:8px}
@container(min-width:600px){
 .paper[data-theme=sage-planner][data-format=study] li:not(:has(.fold[aria-expanded=false])){display:grid;grid-template-columns:2fr 3fr;column-gap:5%;align-items:start}
 .paper[data-theme=sage-planner][data-format=study] .phaseTasks{border-top:none;border-left:1px solid var(--rule);padding-left:18px}
 .paper[data-theme=violet-minimal][data-format=study] .topic{display:grid;grid-template-columns:1fr 40%;gap:12px;align-items:center;padding:9px 0}
 .paper[data-theme=stage-gold][data-format=presentation] li:has(.fold[aria-expanded=false]){display:block}
}
@media(prefers-reduced-motion:reduce){
 .paper *,.paper *:before{transition:none!important;animation:none!important}
}
`;
