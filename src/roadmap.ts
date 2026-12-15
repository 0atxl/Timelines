import { z } from "zod";
import {
  DOCUMENT_LIMITS,
  phasesSectionSchema,
  timelineDocumentSchema,
} from "./domain/document";

import { themeSchema, purposeSchema, densitySchema } from "./domain/themes";
export const maxSections = DOCUMENT_LIMITS.phases.max;
export const kinds = {
  project: "Roadmap",
  study: "Study plan",
  presentation: "Presentation",
};
export const formats = {
  project: "Trail",
  study: "Planner",
  presentation: "Slides",
};
export type Kind = keyof typeof kinds;
export const fieldLimits = {
  title: 120,
  summary: 320,
  label: 40,
  detail: 500,
  task: 180,
};
const line = (max: number) => z.string().trim().min(1).max(max);
const minutes = z.number().int().min(1).max(240).optional();
const subject = line(60).optional();
const notes = {
  eventDate: z.iso.date().optional(),
  slotMinutes: minutes,
  opening: line(900).optional(),
  closing: line(900).optional(),
  qa: z
    .array(z.object({ question: line(240), answer: line(1200) }))
    .max(12)
    .optional(),
};
const phase = phasesSectionSchema.shape.content.shape.phases.element;
const task = phase.shape.tasks.element;
const topic = task.extend({
  subject,
  confidence: z.number().int().min(1).max(5).optional(),
});
export const draftSchema = z.object({
  ...notes,
  kind: purposeSchema,
  title: line(120),
  summary: line(320),
  steps: z
    .array(
      z.object({
        label: line(40),
        title: line(120),
        detail: line(500),
        minutes,
        subjects: z.array(line(60)).max(8).optional(),
        tasks: z.array(line(180)).min(1).max(8),
      }),
    )
    .min(1)
    .max(maxSections),
});

export const roadmapSchema = z
  .object({
    id: z.string().uuid(),
    kind: purposeSchema.default("project"),
    theme: themeSchema.default("field-notebook"),
    layout: purposeSchema.default("project"),
    density: densitySchema.default("comfortable"),
    accent: z.enum(["default", "blue", "rose", "green"]).default("default"),
    font: z.enum(["default", "serif", "sans", "mono"]).default("default"),
    title: line(120),
    summary: line(320),
    ...notes,
    steps: z
      .array(phase.extend({ minutes, tasks: z.array(topic).min(1).max(8) }))
      .min(1)
      .max(maxSections),
    reminders: z.array(task).max(20).default([]),
    runs: z.array(z.number().int().min(0).max(86400)).max(30).default([]),
  })
  .superRefine((plan, ctx) => {
    const result = timelineDocumentSchema.safeParse({
      schemaVersion: 2,
      document: {
        id: plan.id,
        title: plan.title,
        purpose: plan.kind,
        theme: plan.theme,
        appearance: {},
      },
      sections: [
        {
          id: "intro",
          type: "hero",
          content: { headline: plan.title, subhead: plan.summary },
        },
        {
          id: "plan",
          type: "phases",
          content: { heading: "Milestones", phases: plan.steps },
        },
      ],
    });
    if (!result.success)
      ctx.addIssue({ code: "custom", message: result.error.issues[0].message });
  });
export type Roadmap = z.infer<typeof roadmapSchema>;

export function createRoadmap(draft: z.infer<typeof draftSchema>): Roadmap {
  return roadmapSchema.parse({
    ...draft,
    layout: draft.kind,
    id: crypto.randomUUID(),
    steps: draft.steps.map((step) => ({
      ...step,
      id: crypto.randomUUID(),
      tasks: step.tasks.map((text, i) => ({
        subject: step.subjects?.[i],
        id: crypto.randomUUID(),
        text,
        done: false,
      })),
    })),
  });
}

export const example = {
  kind: "project" as const,
  title: "Launch a community garden",
  summary:
    "Turn a vacant plot into a shared growing space. Start with permission and a watering plan before buying supplies.",
  steps: [
    {
      label: "Week 1",
      title: "Find a site",
      detail:
        "Look for a sunny spot with a reliable water source and easy access for neighbours.",
      tasks: [
        "Get written permission from the landowner",
        "Mark out the beds and measure the paths",
      ],
    },
    {
      label: "Week 2",
      title: "Build the beds",
      detail:
        "Host a Saturday workday. Ask each volunteer to bring one tool and label it.",
      tasks: [
        "Check soil suitability for food growing",
        "Assemble raised beds and fill with clean soil",
      ],
    },
    {
      label: "Week 3",
      title: "Plant together",
      detail: "Give each bed a steward and choose a backup for dry weeks.",
      tasks: [
        "Plant and label the first seedlings",
        "Post a weekly watering rota at the gate",
      ],
    },
  ],
};

// The fictional three-day workshop ends two calendar days after it starts.
function inkReviewDate() {
  const today = new Date();
  return new Date(
    Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() + 2),
  )
    .toISOString()
    .slice(0, 10);
}
export const samples: z.infer<typeof draftSchema>[] = [
  example,
  {
    title: "Sketching in ink",
    eventDate: inkReviewDate(),
    summary:
      "Spend three days drawing buildings outdoors with one pen and a pocket sketchbook.",
    steps: [
      {
        label: "Day 1",
        subjects: ["Composition", "Line work"],
        title: "One building, one pen, no erasing",
        detail:
          "Choose a doorway or corner with clear light. Draw it small on the page and let every wrong line stay visible.",
        tasks: [
          "Squint, then draw the biggest shape first",
          "Draw each edge in one continuous stroke",
        ],
      },
      {
        label: "Day 2",
        subjects: ["Pacing", "Composition"],
        title: "Two-minute thumbnails down the street",
        detail:
          "Make six postcard-size sketches, each under two minutes, moving ten paces between views.",
        tasks: [
          "Stop after two minutes on each sketch",
          "Change eye level between sketches",
        ],
      },
      {
        label: "Day 3",
        subjects: ["Materials", "Line work"],
        title: "Turn a blot into a shadow",
        detail:
          "Pick a building with strong shadows. Turn a stray mark into a tree or a lamp post.",
        tasks: [
          "Carry a rag and a waterproof fineliner",
          "Finish one sketch entirely in hatching",
        ],
      },
    ],
    kind: "study",
  },
  {
    title: "Quieter cities",
    slotMinutes: 10,
    opening:
      "Close your eyes for fifteen seconds. How many sounds can you place?",
    closing:
      "Pick one corner on your walk home and listen for the first thing you would change.",
    qa: [
      {
        question: "How would we know the trial worked?",
        answer:
          "Record the same corner at the same time before and after the change. Ask nearby residents what they noticed.",
      },
      {
        question: "Where could a small business start?",
        answer:
          "Check when fans and deliveries run. Start with one change that a neighbour can hear from the street.",
      },
    ],
    summary:
      "A ten-minute talk on reducing street noise. Follow one sound from a busy junction to a bedroom window.",
    steps: [
      {
        label: "Slide 1",
        minutes: 2,
        title: "One corner, three noises",
        detail:
          "Open on a busy junction: traffic hum, ventilation drone, and chairs scraping outside a cafe.",
        tasks: [
          "Play a 15-second field recording, then stop",
          "Name the three sources on screen",
        ],
      },
      {
        label: "Slide 2",
        minutes: 3,
        title: "Fix one: quiet the source",
        detail:
          "Show where the noise starts: tyres, fans, delivery doors. Ask what can be switched off or slowed.",
        tasks: [
          "Compare a fan at full and half speed",
          "List one change a shop can make today",
        ],
      },
      {
        label: "Slide 3",
        minutes: 4,
        title: "Fix two: soften the path",
        detail:
          "Trace the sound from the junction to a bedroom window. Show where a barrier could interrupt its path.",
        tasks: [
          "Sketch the path from road to window",
          "Ask the audience to pick one corner for a trial",
        ],
      },
    ],
    kind: "presentation",
  },
];
