import { useRef, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import {
  themeCatalog,
  themeSchema,
  type DocumentTheme,
} from "../../src/domain/themes";

import { palettes } from "./presets";
import { Paper } from "./paper";
import type { Roadmap } from "../../src/roadmap";
export function Themes({
  plan,
  value,
  choose,
  disabled,
}: {
  plan?: Roadmap;
  value: DocumentTheme;
  choose: (theme: DocumentTheme) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const pop = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className="themeButton"
        aria-label={"Theme: " + themeCatalog[value].name}
        disabled={disabled}
        onClick={() => {
          setOpen(true);
          pop.current?.showModal();
        }}
      >
        <i style={{ background: palettes[value][2] }} />
        {themeCatalog[value].name}
        <ChevronDown />
      </button>
      <dialog
        onClose={() => setOpen(false)}
        className="themeDialog"
        aria-label="Document theme"
        ref={pop}
      >
        <div className="row">
          <h2>Choose a theme</h2>
          <button
            type="button"
            aria-label="Close themes"
            onClick={() => pop.current?.close()}
          >
            <X />
          </button>
        </div>
        <div className="swatches">
          {open &&
            plan &&
            themeSchema.options.map((theme) => {
              return (
                <button
                  key={theme}
                  aria-label={themeCatalog[theme].name}
                  type="button"
                  aria-pressed={theme === value}
                  onClick={() => {
                    choose(theme);
                    pop.current?.close();
                  }}
                >
                  <div className="proof" aria-hidden="true">
                    <Paper preview plan={{ ...plan, theme }} />
                  </div>
                  <div className="caption">
                    {themeCatalog[theme].name} {theme === value && <Check />}
                  </div>
                </button>
              );
            })}
        </div>
      </dialog>
    </>
  );
}
