// Reading what a business sends: users with answers, in the few shapes an agent is likely to produce.

import { z } from "zod";
import type { Birth } from "./chart/index.js";
import type { Answer } from "./scoring.js";

export const AnswerShape = z.object({
  question: z.string().describe("The question id, such as AE_Q4 or DIM_BODY_01."),
  ranked: z.array(z.string()).min(1).max(3).optional().describe("For ranking questions: option ids, most like the user first. One to three of them."),
  chosen: z.string().optional().describe("For Resonance questions: the one option id that fits."),
  confidence: z.number().min(0).max(1).optional().describe("How sure you are the data supports this answer, 0 to 1. Leave out for 1."),
  evidence: z.string().optional().describe("A short phrase saying what in the user's data led to this answer."),
});

export const BirthShape = z.object({
  date: z.string().describe("Date of birth as YYYY-MM-DD."),
  time: z.string().optional().describe("Local time of birth as HH:MM, 24-hour. Leave out if unknown; do not guess."),
  timezone: z.string().optional().describe("Time zone of the birthplace as an IANA name, such as America/Vancouver. Needed for the birth time to be used."),
  lat: z.number().min(-90).max(90).optional().describe("Latitude of the birthplace, north positive. Needed for the rising sign and houses."),
  lng: z.number().min(-180).max(180).optional().describe("Longitude of the birthplace, east positive."),
  name: z.string().optional().describe("Full name given at birth. Only numerology uses it; leave it out if you do not need those numbers."),
});

export const UserShape = z.object({
  id: z.string().min(1).describe("An id for the user that is not their name or email."),
  answers: z.array(AnswerShape).optional().describe("Answers to the behavioural questions, from the user's data. Leave out if you only have birth details."),
  birth: BirthShape.optional().describe("Birth details, if you hold them, for the six birth-chart frameworks."),
});

export type UserInput = { id: string; answers: Answer[]; birth?: Birth };

/** Accepts one user, a list of users, or { users: [...] }. Says plainly what is wrong if it is none of those. */
export function readUsers(raw: unknown): UserInput[] {
  const list = Array.isArray(raw) ? raw : raw && typeof raw === "object" && Array.isArray((raw as { users?: unknown }).users) ? (raw as { users: unknown[] }).users : [raw];
  return list.map((item, i) => {
    const parsed = UserShape.safeParse(item);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      throw new Error(`User ${i + 1}: ${first.path.join(".") || "input"} ${first.message.toLowerCase()}. Each user needs an "id", and "answers", "birth" or both.`);
    }
    return { id: parsed.data.id, answers: parsed.data.answers ?? [], birth: parsed.data.birth };
  });
}
