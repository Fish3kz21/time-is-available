import { z } from "zod";

export const eventTypeSchema = z.enum([
  "kill",
  "death",
  "assist",
  "item_purchase",
  "objective",
  "damage_taken",
  "ability_used",
  "positioning_risk",
  "other",
]);

export const gameSourceSchema = z.enum(["video", "input", "system"]);

export const startSessionInputSchema = z.object({
  userId: z.string().min(1),
  gameId: z.string().min(1),
  map: z.string().min(1),
  role: z.string().min(1),
  mode: z.string().min(1),
  patchVersion: z.string().min(1),
  hardwareProfile: z.object({
    gpu: z.string().min(1),
    dlssEnabled: z.boolean().default(false),
    driverVersion: z.string().min(1),
  }),
});

export const telemetryEventSchema = z.object({
  t: z.number().min(0),
  source: gameSourceSchema,
  eventType: eventTypeSchema,
  payload: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).default({}),
  confidence: z.number().min(0).max(1),
});

export const inputEventSchema = z.object({
  t: z.number().min(0),
  keyOrButton: z.string().min(1),
  action: z.enum(["press", "release"]),
  value: z.number().optional(),
});

export type EventType = z.infer<typeof eventTypeSchema>;
export type StartSessionInput = z.infer<typeof startSessionInputSchema>;
export type TelemetryEvent = z.infer<typeof telemetryEventSchema>;
export type InputEvent = z.infer<typeof inputEventSchema>;

export type CoachingSuggestion = {
  t: number;
  category: "micro" | "macro" | "review";
  confidence: number;
  suggestion: string;
  reason: string;
};

export type LearningProfile = {
  sessionCount: number;
  aggressiveScore: number;
  survivalScore: number;
  objectiveScore: number;
};
