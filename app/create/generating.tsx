import { MAX_ATTACHMENT_MB } from "../../src/domain/attachments";
import { Bird } from "../brand";
import { themeCatalog, type DocumentTheme } from "../../src/domain/themes";
import { palettes } from "./presets";
import type { CSSProperties } from "react";

export async function readGeneration(
  response: Response,
  notify: (status: string) => void,
) {
  if (
    response.status === 413 &&
    !response.headers.get("content-type")?.includes("application/json")
  )
    return {
      error: `This upload exceeds the host’s request limit. Try a file under ${MAX_ATTACHMENT_MB} MB.`,
    };
  if (
    !response.ok &&
    !response.headers.get("content-type")?.includes("application/json")
  ) {
    return {
      error: `The generation server returned HTTP ${response.status}. Your brief is still here.`,
    };
  }
  if (
    !response.headers.get("content-type")?.includes("application/x-ndjson") ||
    !response.body
  )
    return response.json();
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) throw new Error("Generation ended early");
      buffer += value;
      const lines = buffer.split("\n");
      buffer = lines.pop()!;
      for (const line of lines) {
        const event = JSON.parse(line);
        if (typeof event.status === "string") notify(event.status);
        else return event;
      }
    }
  } finally {
    reader.releaseLock();
  }
}

const route = "M63 146 C126 146 128 87 206 87 S315 147 395 119 S455 61 519 61";
export function Generating({
  model,
  theme,
  status,
  stop,
}: {
  model: string;
  theme: DocumentTheme;
  status: string;
  stop: () => void;
}) {
  const [page, ink, accent] = palettes[theme];
  return (
    <section
      className="generating"
      style={
        {
          "--paperTone": page,
          "--pen": ink,
          "--route": accent,
        } as CSSProperties
      }
    >
      <div className="draftStack" aria-hidden="true">
        <div className="draftPage">
          <div className="draftTitle">
            <i />
            <i />
          </div>
          <svg viewBox="0 0 580 220" className="draftFlight">
            <path
              d={route}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              opacity=".18"
              strokeDasharray="4 6"
            />
            <path
              className="inkPath"
              d={route}
              fill="none"
              stroke="var(--route)"
              strokeWidth="3"
              strokeLinecap="round"
              pathLength="1"
            />
            {[
              [63, 146],
              [206, 87],
              [395, 119],
              [519, 61],
            ].map(([x, y], i) => (
              <g key={x} transform={`translate(${x} ${y})`}>
                <g className={"stamp stamp" + i}>
                  <circle
                    fill="var(--paperTone)"
                    stroke="var(--route)"
                    strokeWidth="3"
                    r="10"
                  />
                  <circle r="5" fill="var(--route)" />
                  <rect
                    x="-35"
                    y="24"
                    width="70"
                    height="8"
                    rx="4"
                    fill="currentColor"
                    opacity=".3"
                  />
                  <rect
                    x="-23"
                    y="39"
                    width="46"
                    height="5"
                    rx="2.5"
                    fill="currentColor"
                    opacity=".13"
                  />
                </g>
              </g>
            ))}
            <g className="courier" style={{ offsetPath: `path("${route}")` }}>
              <g transform="translate(-29 -52)">
                <Bird width={58} height={44} />
              </g>
            </g>
          </svg>
        </div>
      </div>
      <h1 role="status">{status}</h1>
      <p>
        {themeCatalog[theme].name} · {model}
      </p>
      <button type="button" autoFocus onClick={stop}>
        Stop generation
      </button>
    </section>
  );
}
