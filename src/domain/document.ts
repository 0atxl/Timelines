import { z } from "zod";

import { DEFAULT_DOCUMENT_THEME, documentAppearanceSchema, purposeSchema, themeCatalog, themeSchema } from "./themes";
export { densitySchema, purposeSchema, themeSchema } from "./themes";

export const DOCUMENT_SCHEMA_VERSION = 2;
export const DOCUMENT_LIMITS = {
  idLength: 80,
  sections: { min: 2, max: 8 },
  cards: { min: 1, max: 6 },
  stops: { min: 2, max: 12, trailMax: 8 },
  allocations: { min: 2, max: 8 },
  steps: { min: 2, max: 6 },
  phases: { min: 1, max: 20 },
  tasks: { min: 1, max: 8 },
} as const;

export const idSchema = z
  .string()
  .trim()
  .min(1)
  .max(DOCUMENT_LIMITS.idLength)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a stable kebab-case ID");

const shortText = z.string().trim().min(1).max(120);
const bodyText = z.string().trim().min(1).max(900);

export const widthSchema = z.enum(["small", "medium", "large", "full"]);
export const accentSchema = z.enum(["brick", "amber", "teal", "graphite"]);

const sectionStyleSchema = z.object({
  accent: accentSchema.default("brick"),
});

const baseSectionFields = {
  id: idSchema,
  width: widthSchema.default("full"),
  hidden: z.boolean().default(false),
  style: sectionStyleSchema.default({ accent: "brick" }),
};

export const heroSectionSchema = z.object({
  ...baseSectionFields,
  type: z.literal("hero"),
  layout: z.enum(["focused", "split"]).default("focused"),
  content: z.object({
    eyebrow: z.string().trim().max(80).default(""),
    headline: z.string().trim().min(1).max(140),
    subhead: z.string().trim().min(1).max(320),
    note: z.string().trim().max(100).optional(),
  }),
});

const cardSchema = z.object({
  id: idSchema,
  title: shortText,
  body: bodyText,
  meta: z.string().trim().max(80).optional(),
});

export const cardsSectionSchema = z.object({
  ...baseSectionFields,
  type: z.literal("cards"),
  layout: z.enum(["single", "two-column", "three-column"]).default("two-column"),
  content: z.object({
    heading: shortText,
    lede: z.string().trim().max(320).optional(),
    cards: z.array(cardSchema).min(DOCUMENT_LIMITS.cards.min).max(DOCUMENT_LIMITS.cards.max),
  }),
});

const timelineStopSchema = z.object({
  id: idSchema,
  label: shortText,
  detail: z.string().trim().max(180).optional(),
  date: z.string().trim().max(40).optional(),
  targetSectionId: idSchema.optional(),
});

export const timelineSectionSchema = z.object({
  ...baseSectionFields,
  type: z.literal("timeline"),
  layout: z.enum(["trail", "linear"]).default("trail"),
  content: z.object({
    heading: shortText,
    lede: z.string().trim().max(320).optional(),
    stops: z.array(timelineStopSchema).min(DOCUMENT_LIMITS.stops.min).max(DOCUMENT_LIMITS.stops.max),
  }),
}).superRefine((section, context) => {
  if (section.layout === "trail" && section.content.stops.length > DOCUMENT_LIMITS.stops.trailMax) {
    context.addIssue({
      code: "custom",
      message: "Trail timelines support at most 8 stops; use the linear layout for 9 to 12 stops",
      path: ["content", "stops"],
    });
  }
});

const allocationItemSchema = z.object({
  id: idSchema,
  label: shortText,
  amount: z.number().finite().min(0).max(100),
  unit: z.string().trim().min(1).max(20).default("%"),
  priority: z.enum(["critical", "high", "steady", "light"]).default("steady"),
  detail: z.string().trim().max(240).optional(),
});

export const allocationSectionSchema = z.object({
  ...baseSectionFields,
  type: z.literal("allocation"),
  layout: z.enum(["bars", "matrix"]).default("bars"),
  content: z.object({
    heading: shortText,
    lede: z.string().trim().max(320).optional(),
    items: z.array(allocationItemSchema).min(DOCUMENT_LIMITS.allocations.min).max(DOCUMENT_LIMITS.allocations.max),
  }),
});

const processStepSchema = z.object({
  id: idSchema,
  title: shortText,
  body: z.string().trim().min(1).max(280),
  tag: z.string().trim().max(40).optional(),
});

export const processSectionSchema = z.object({
  ...baseSectionFields,
  type: z.literal("process"),
  layout: z.enum(["flow", "comparison"]).default("flow"),
  content: z.object({
    heading: shortText,
    lede: z.string().trim().max(320).optional(),
    steps: z.array(processStepSchema).min(DOCUMENT_LIMITS.steps.min).max(DOCUMENT_LIMITS.steps.max),
  }),
});

const taskSchema = z.object({
  id: idSchema,
  text: z.string().trim().min(1).max(180),
  done: z.boolean().default(false),
});

const phaseSchema = z.object({
  id: idSchema,
  label: z.string().trim().max(40).optional(),
  title: shortText,
  detail: z.string().trim().max(500).optional(),
  tasks: z.array(taskSchema).min(DOCUMENT_LIMITS.tasks.min).max(DOCUMENT_LIMITS.tasks.max),
  deliverable: z.string().trim().max(240).optional(),
});

export const phasesSectionSchema = z.object({
  ...baseSectionFields,
  type: z.literal("phases"),
  layout: z.enum(["accordion", "checklist"]).default("accordion"),
  content: z.object({
    heading: shortText,
    lede: z.string().trim().max(320).optional(),
    phases: z.array(phaseSchema).min(DOCUMENT_LIMITS.phases.min).max(DOCUMENT_LIMITS.phases.max),
  }),
});

// Native Study owns its subjects, schedule and user progress in one section.
export const STUDY_LIMITS = { subjects: 8, periods: 8, topics: 16, reminders: 12, days: 56 } as const;
const studyDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
}, 'Use a real calendar date in YYYY-MM-DD form');
const studyTopicSchema = z.object({
  id: idSchema, subjectId: idSchema, day: z.number().int().min(1).max(STUDY_LIMITS.days),
  text: z.string().trim().min(1).max(180), done: z.boolean().default(false),
  confidence: z.number().int().min(0).max(5).nullable().default(null),
});
export const studySectionSchema = z.object({
  ...baseSectionFields, type: z.literal("study"), layout: z.literal("planner"),
  width: z.literal("full"), style: z.object({ accent: z.literal("teal") }).default({ accent: "teal" }),
  content: z.object({
    heading: shortText, lede: z.string().trim().max(320).optional(),
    totalDays: z.number().int().min(1).max(STUDY_LIMITS.days),
    startDate: studyDateSchema.optional(),
    event: z.object({ name: shortText, date: studyDateSchema.optional() }).optional(),
    subjects: z.array(z.object({ id: idSchema, title: shortText, detail: z.string().trim().max(240).optional() })).min(1).max(STUDY_LIMITS.subjects),
    periods: z.array(z.object({
      id: idSchema, title: shortText, detail: z.string().trim().max(500).optional(),
      startDay: z.number().int().min(1).max(STUDY_LIMITS.days),
      endDay: z.number().int().min(1).max(STUDY_LIMITS.days),
      tasks: z.array(studyTopicSchema).min(1).max(STUDY_LIMITS.topics),
    })).min(1).max(STUDY_LIMITS.periods),
    reminders: z.array(taskSchema).max(STUDY_LIMITS.reminders).default([]),
  }),
}).superRefine((section, context) => {
  const c = section.content;
  const subjects = new Set(c.subjects.map(s => s.id));
  const ranges = [...c.periods].sort((a,b) => a.startDay - b.startDay);
  let nextDay = 1;
  for (const period of ranges) {
    if (period.startDay !== nextDay || period.endDay < period.startDay || period.endDay > c.totalDays)
      context.addIssue({ code: 'custom', message: 'Periods must partition days 1 through totalDays without gaps or overlaps.' });
    nextDay = period.endDay + 1;
    const days = new Set(period.tasks.map(t => t.day));
    for (let day = period.startDay; day <= period.endDay; day++) {
      if (!days.has(day)) context.addIssue({ code: 'custom', message: `Day ${day} needs actionable topic work.` });
    }
    for (const topic of period.tasks) {
      if (!subjects.has(topic.subjectId)) context.addIssue({ code: 'custom', message: `Unknown subject: ${topic.subjectId}` });
      if (topic.day < period.startDay || topic.day > period.endDay) context.addIssue({ code: 'custom', message: 'Topic day must lie within its period.' });
    }
  }
  if (nextDay !== c.totalDays + 1) context.addIssue({ code: 'custom', message: 'Periods must cover the full requested horizon, including a partial final period.' });
});
export type StudySection = z.infer<typeof studySectionSchema>;

// Native Presentation: minutes are planned content; timestamps and elapsed ms are user state.
export const PRESENTATION_LIMITS = { slides: 20, qa: 12, preflight: 16, rehearsals: 30, minutes: 240, rehearsalMs: 86_400_000 } as const;
const timestampSchema = z.number().int().min(0).max(8_640_000_000_000_000);
export const rehearsalRecordSchema = z.object({
  id: idSchema, startedAt: timestampSchema, endedAt: timestampSchema,
  durationMs: z.number().int().min(0).max(PRESENTATION_LIMITS.rehearsalMs),
}).refine(r => r.endedAt >= r.startedAt && r.durationMs === r.endedAt - r.startedAt, 'Duration must equal elapsed timestamps.');
export const presentationSectionSchema = z.object({
  ...baseSectionFields, type: z.literal('presentation'), layout: z.literal('deck'), width: z.literal('full'),
  style: z.object({ accent: z.literal('amber') }).default({ accent: 'amber' }),
  content: z.object({
    heading: shortText, lede: z.string().trim().max(320).optional(),
    event: z.object({ name: shortText.optional(), date: studyDateSchema.optional() }).refine(e => !!e.name || !!e.date, 'Supply an event name or date.').optional(),
    slotMinutes: z.number().finite().min(0).max(PRESENTATION_LIMITS.minutes).multipleOf(0.01).nullable().default(null),
    opening: z.string().trim().max(900).optional(), closing: z.string().trim().max(900).optional(),
    slides: z.array(z.object({
      id: idSchema, title: shortText, keyMessage: z.string().trim().min(1).max(500),
      notes: z.string().trim().max(2000).default(''),
      plannedMinutes: z.number().finite().min(0).max(PRESENTATION_LIMITS.minutes).multipleOf(0.01).nullable().default(null),
      visualSuggestion: z.string().trim().max(240).optional(), done: z.boolean().default(false), expanded: z.boolean().default(false),
    })).min(1).max(PRESENTATION_LIMITS.slides),
    qaPrep: z.array(z.object({ id: idSchema, question: z.string().trim().min(1).max(240), answer: z.string().trim().min(1).max(1200), expanded: z.boolean().default(false) })).max(PRESENTATION_LIMITS.qa).default([]),
    preflight: z.array(taskSchema).min(1).max(PRESENTATION_LIMITS.preflight),
    rehearsal: z.object({ startedAt: timestampSchema.nullable().default(null), records: z.array(rehearsalRecordSchema).max(PRESENTATION_LIMITS.rehearsals).default([]) }).default({ startedAt: null, records: [] }),
  }),
});
export type PresentationSection = z.infer<typeof presentationSectionSchema>;

export const sectionSchema = z.discriminatedUnion("type", [
  heroSectionSchema,
  cardsSectionSchema,
  timelineSectionSchema,
  allocationSectionSchema,
  processSectionSchema,
  phasesSectionSchema,
  studySectionSchema,
  presentationSectionSchema,
]);

const documentMetadataSchema = z.object({
  id: idSchema,
  title: shortText,
  purpose: purposeSchema,
  theme: themeSchema.default(DEFAULT_DOCUMENT_THEME),
  appearance: documentAppearanceSchema,
});

export const timelineDocumentSchema = z
  .object({
    schemaVersion: z.literal(DOCUMENT_SCHEMA_VERSION),
    document: documentMetadataSchema,
    sections: z.array(sectionSchema).min(DOCUMENT_LIMITS.sections.min).max(DOCUMENT_LIMITS.sections.max),
  })
  .superRefine((document, context) => {
    const metadata = document.document;
    if (!(themeCatalog[metadata.theme].capabilities.colorModes as readonly string[]).includes(metadata.appearance.colorMode)) {
      context.addIssue({ code: "custom", message: "This theme does not support that paper palette", path: ["document", "appearance", "colorMode"] });
    }
    const studies = document.sections.filter(s => s.type === 'study');
    if (studies.length > 1 || studies.length && metadata.purpose !== 'study') context.addIssue({ code: 'custom', message: 'Native Study requires study purpose and at most one schedule.' });
    const presentations = document.sections.filter(s => s.type === 'presentation');
    if (presentations.length > 1 || presentations.length && metadata.purpose !== 'presentation') context.addIssue({ code: 'custom', message: 'Native Presentation requires presentation purpose and at most one deck.' });
    if (presentations.length && (document.sections[0].type !== 'hero' || document.sections.filter(s => s.type === 'hero').length !== 1)) context.addIssue({ code: 'custom', message: 'Native Presentation starts with one hero: headline is the key takeaway, subhead is context.' });
    const ids = new Set<string>();
    const sectionIds = new Set(document.sections.map((section) => section.id));

    const addId = (id: string, path: (string | number)[]) => {
      if (ids.has(id)) {
        context.addIssue({
          code: "custom",
          message: `Duplicate stable ID: ${id}`,
          path,
        });
      }
      ids.add(id);
    };

    addId(document.document.id, ["document", "id"]);

    document.sections.forEach((section, sectionIndex) => {
      addId(section.id, ["sections", sectionIndex, "id"]);

      if (section.type === 'presentation') [...section.content.slides, ...section.content.qaPrep, ...section.content.preflight, ...section.content.rehearsal.records].forEach(item => addId(item.id, ['sections', sectionIndex, 'content']));
      if (section.type === 'study') {
        const all = [...section.content.subjects, ...section.content.reminders, ...section.content.periods.flatMap(p => [p, ...p.tasks])];
        all.forEach(item => addId(item.id, ['sections', sectionIndex, 'content']));
      }
      if (section.type === "cards") {
        section.content.cards.forEach((card, cardIndex) =>
          addId(card.id, ["sections", sectionIndex, "content", "cards", cardIndex, "id"]),
        );
      }

      if (section.type === "timeline") {
        section.content.stops.forEach((stop, stopIndex) => {
          addId(stop.id, ["sections", sectionIndex, "content", "stops", stopIndex, "id"]);
          if (stop.targetSectionId && !sectionIds.has(stop.targetSectionId)) {
            context.addIssue({
              code: "custom",
              message: `Unknown target section: ${stop.targetSectionId}`,
              path: [
                "sections",
                sectionIndex,
                "content",
                "stops",
                stopIndex,
                "targetSectionId",
              ],
            });
          }
        });
      }

      if (section.type === "allocation") {
        section.content.items.forEach((item, itemIndex) =>
          addId(item.id, ["sections", sectionIndex, "content", "items", itemIndex, "id"]),
        );
      }

      if (section.type === "process") {
        section.content.steps.forEach((step, stepIndex) =>
          addId(step.id, ["sections", sectionIndex, "content", "steps", stepIndex, "id"]),
        );
      }

      if (section.type === "phases") {
        section.content.phases.forEach((phase, phaseIndex) => {
          addId(phase.id, [
            "sections",
            sectionIndex,
            "content",
            "phases",
            phaseIndex,
            "id",
          ]);
          phase.tasks.forEach((task, taskIndex) =>
            addId(task.id, [
              "sections",
              sectionIndex,
              "content",
              "phases",
              phaseIndex,
              "tasks",
              taskIndex,
              "id",
            ]),
          );
        });
      }
    });
  });

export type TimelineDocument = z.infer<typeof timelineDocumentSchema>;
export type TimelineSection = TimelineDocument["sections"][number];
export type HeroSection = z.infer<typeof heroSectionSchema>;
export type CardsSection = z.infer<typeof cardsSectionSchema>;
export type TimelineTrailSection = z.infer<typeof timelineSectionSchema>;
export type AllocationSection = z.infer<typeof allocationSectionSchema>;
export type ProcessSection = z.infer<typeof processSectionSchema>;
export type PhasesSection = z.infer<typeof phasesSectionSchema>;

export function parseTimelineDocument(input: unknown): TimelineDocument {
  return timelineDocumentSchema.parse(input);
}

export function safeParseTimelineDocument(input: unknown) {
  return timelineDocumentSchema.safeParse(input);
}
