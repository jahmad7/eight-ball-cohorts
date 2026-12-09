// The scoring algorithm, carried over from the source framework's scoring engine and its
// Enneagram and Spiral Dynamics finalisers.
//
// What is the same: ranking multipliers of 3, 2, 1; each option's weights added to its framework;
// cross-weights added to the other framework; confidence as the gap between the top two scores
// divided by the top score; core type, wing, tritype, instinct stack, dominant, secondary and
// emerging level all worked out the same way.
//
// What is new: an answer here comes from an agent reading a user's data, not from the user. So an
// answer may rank only the options the data supports, may carry the agent's own confidence
// (0 to 1), which scales its weight, and may be left out altogether.

import { BY_ID, DIMENSIONS, ENNEAGRAM_TYPES, INSTINCTS, SPIRAL_LEVELS, type Question } from "./framework.js";

export type Answer = {
  /** The question's id, such as AE_Q4. */
  question: string;
  /** For ranking questions: option ids, most like the user first. One, two or all three. */
  ranked?: string[];
  /** For resonance questions: the one option that fits. */
  chosen?: string;
  /** How sure the agent is that the data supports this answer, 0 to 1. Left out means 1. */
  confidence?: number;
  /** What in the user's data led to this answer. Kept for audit; not used in scoring. */
  evidence?: string;
};

export type Scores = {
  enneagram: Record<string, number>;
  instinct: Record<string, number>;
  spiral: Record<string, number>;
  /** Each resonance dimension's answered scores. */
  resonance: Record<string, number[]>;
  /** How many questions of each framework were answered. */
  answered: Record<string, number>;
  /** Answers that could not be used, and why. */
  issues: string[];
};

/** As in the source framework: first place counts three times, second twice, third once. */
const RANKING_MULTIPLIERS = [3, 2, 1];

const zero = (keys: readonly string[]) => Object.fromEntries(keys.map((k) => [k, 0])) as Record<string, number>;

function bucket(scores: Scores, framework: string, key: string): Record<string, number> | null {
  if (framework === "enneagram") return scores.enneagram;
  if (framework === "instinct") return scores.instinct;
  if (framework === "spiral") return scores.spiral;
  return null;
}

/** Cross-weights point at the other framework: type keys are Enneagram, everything else a Spiral level. */
const crossFramework = (key: string) => (key.startsWith("type") ? "enneagram" : "spiral");

function add(scores: Scores, framework: string, weights: Record<string, number> | undefined, by: number) {
  if (!weights) return;
  for (const [key, value] of Object.entries(weights)) {
    const into = bucket(scores, framework, key);
    if (into) into[key] = (into[key] ?? 0) + value * by;
  }
}

function useRanking(scores: Scores, q: Question, a: Answer, sure: number) {
  const ranked = a.ranked ?? [];
  const known = new Set(q.options.map((o) => o.id));
  if (!ranked.length) return void scores.issues.push(`${q.id}: no options were ranked.`);
  if (new Set(ranked).size !== ranked.length) return void scores.issues.push(`${q.id}: an option was ranked twice.`);
  const strangers = ranked.filter((id) => !known.has(id));
  if (strangers.length) return void scores.issues.push(`${q.id}: unknown option ${strangers.join(", ")}. Options are ${[...known].join(", ")}.`);
  ranked.forEach((option, place) => {
    const by = (RANKING_MULTIPLIERS[place] ?? 1) * sure;
    add(scores, q.framework, q.weights?.[option], by);
    for (const [key, value] of Object.entries(q.crossWeights?.[option] ?? {})) add(scores, crossFramework(key), { [key]: value }, by);
  });
  scores.answered[q.framework]++;
}

function useScenario(scores: Scores, q: Question, a: Answer) {
  const option = q.options.find((o) => o.id === a.chosen);
  if (!option || option.score === undefined) return void scores.issues.push(`${q.id}: unknown option ${a.chosen ?? "(none)"}. Options are ${q.options.map((o) => o.id).join(", ")}.`);
  scores.resonance[q.dimension as string].push(option.score);
  scores.answered.resonance++;
}

/** Add up everything a set of answers is evidence for. Answers that cannot be used are reported, not guessed at. */
export function score(answers: Answer[]): Scores {
  const scores: Scores = {
    enneagram: zero(ENNEAGRAM_TYPES), instinct: zero(INSTINCTS), spiral: zero(SPIRAL_LEVELS),
    resonance: Object.fromEntries(DIMENSIONS.map((d) => [d, [] as number[]])),
    answered: { enneagram: 0, instinct: 0, spiral: 0, resonance: 0 },
    issues: [],
  };
  const seen = new Set<string>();
  for (const a of answers) {
    const q = BY_ID.get(a.question);
    if (!q) {
      scores.issues.push(`${a.question}: no such question.`);
      continue;
    }
    if (seen.has(q.id)) {
      scores.issues.push(`${q.id}: answered more than once; only the first answer was used.`);
      continue;
    }
    seen.add(q.id);
    const sure = a.confidence === undefined ? 1 : Math.max(0, Math.min(1, Number(a.confidence)));
    if (!Number.isFinite(sure)) {
      scores.issues.push(`${q.id}: confidence must be a number from 0 to 1.`);
      continue;
    }
    if (q.kind === "ranking") useRanking(scores, q, a, sure);
    else useScenario(scores, q, a);
  }
  // a confidence such as 0.4 leaves a stray fraction in the arithmetic; keep three decimal places
  for (const table of [scores.enneagram, scores.instinct, scores.spiral]) for (const k of Object.keys(table)) table[k] = Math.round(table[k] * 1000) / 1000;
  return scores;
}

/** How clearly one result leads: the gap between the top two, as a share of the top. 0 when nothing has scored. */
export function confidence(scores: Record<string, number>): number {
  const [top = 0, second = 0] = Object.values(scores).sort((a, b) => b - a);
  return top <= 0 ? 0 : (top - second) / top;
}

export const ranked = (scores: Record<string, number>) => Object.entries(scores).sort((a, b) => b[1] - a[1]);
