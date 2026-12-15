import { z } from "zod";

export const purposeSchema = z.enum(["study", "presentation", "project"]);
export const densitySchema = z.enum(["compact", "comfortable", "spacious"]);

// Visual themes are independent of document purpose and section composition.
export const themeCatalog = {
  "field-notebook": {
    name: "Field Notebook",
    capabilities: { colorModes: ["light"], grid: true, halftone: false },
  },
  "retro-poster": { name: "Retro Poster", capabilities: { colorModes: ["light"], grid: false, halftone: true } },
  mono: { name: "Mono", capabilities: { colorModes: ["light", "dark"], grid: false, halftone: false } },
  "signal-red": { name: "Signal Red", capabilities: { colorModes: ["light", "dark"], grid: false, halftone: false } },
  "playful-minimal": { name: "Playful Minimal", capabilities: { colorModes: ["light"], grid: false, halftone: false } },
  "sage-planner": { name: "Sage Planner", capabilities: { colorModes: ["light"], grid: false, halftone: false } },
  "violet-minimal": { name: "Violet Minimal", capabilities: { colorModes: ["light"], grid: false, halftone: false } },
  "stage-gold": { name: "Stage Gold", capabilities: { colorModes: ["light"], grid: false, halftone: false } },
  "cobalt-minimal": { name: "Cobalt Minimal", capabilities: { colorModes: ["light"], grid: false, halftone: false } },
} as const;

export const DEFAULT_DOCUMENT_THEME = "field-notebook";
export const themeSchema = z.enum([DEFAULT_DOCUMENT_THEME, "retro-poster", "mono", "signal-red", "playful-minimal", "sage-planner", "violet-minimal", "stage-gold", "cobalt-minimal"]);
export type DocumentTheme = z.infer<typeof themeSchema>;

export const documentAppearanceSchema = z.object({
  density: densitySchema.default("comfortable"),
  colorMode: z.enum(["light", "dark"]).default("light"),
  grid: z.boolean().default(true),
  halftone: z.boolean().default(true),
});

export type DocumentAppearance = z.infer<typeof documentAppearanceSchema>;
