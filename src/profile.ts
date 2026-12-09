// One user's profile: what their answers add up to in each framework, and whether there is
// enough evidence to stand behind it.

import { DIMENSIONS, QUESTIONS, SPIRAL_LEVELS, TRAITS } from "./framework.js";
import { chart, type Birth, type Chart } from "./chart/index.js";
import { confidence, ranked, score, type Answer } from "./scoring.js";

/** The Enneagram's three centres. */
const CENTERS: Record<string, number[]> = { gut: [8, 9, 1], heart: [2, 3, 4], head: [5, 6, 7] };
/** The Hornevian stances: how each type goes after what it wants. */
const STANCES: Record<string, number[]> = { assertive: [3, 7, 8], compliant: [1, 2, 6], withdrawn: [4, 5, 9] };

/**
 * When a result counts as settled. These are the source framework's own stopping rules from its adaptive
 * engine. It stops asking, and takes the leader as the answer, as soon as either is true:
 *   - at least `questions` answered and the leader ahead of the runner-up by `confidence` of its score
 *   - `all` questions answered
 * One thing is stricter here: with every question answered the leader must still be ahead at all.
 * An exact tie is not a result.
 */
export const RULES = {
  enneagram: { questions: 4, confidence: 0.2, all: 9 },
  spiral: { questions: 3, confidence: 0.2, all: 8 },
  instinct: { questions: 1, confidence: 0.2, all: 2 },
  resonance: { questions: 7 },
};

function settled(rule: { questions: number; confidence: number; all: number }, answered: number, lead: number): boolean {
  return (answered >= rule.questions && lead >= rule.confidence) || (answered >= rule.all && lead > 0);
}

const total = (framework: string) => QUESTIONS.filter((q) => q.framework === framework).length;
const typeNumber = (key: string) => parseInt(key.replace("type", ""), 10);
const groupOf = (groups: Record<string, number[]>, type: number) => Object.keys(groups).find((g) => groups[g].includes(type)) as string;
const round = (n: number) => Math.round(n * 100) / 100;

export type Profile = {
  id: string;
  enneagram: {
    settled: boolean; type: number | null; name: string | null; wing: number | null; center: string | null; stance: string | null;
    tritype: number[] | null; confidence: number; answered: number; of: number; scores: Record<string, number>;
  };
  instinct: { settled: boolean; variant: string | null; stack: string | null; confidence: number; answered: number; of: number; scores: Record<string, number> };
  spiral: {
    settled: boolean; dominant: string | null; secondary: string | null; emerging: string | null; name: string | null;
    confidence: number; answered: number; of: number; scores: Record<string, number>;
  };
  resonance: { settled: boolean; scores: Record<string, number | null>; lowest: string | null; highest: string | null; answered: number; of: number };
  /** The six birth-chart frameworks, when birth details were given; otherwise null. */
  chart: Chart | null;
  /** Answers or birth details that could not be used. */
  issues: string[];
};

export function buildProfile(id: string, answers: Answer[], birth?: Birth): Profile {
  const s = score(answers);
  let born: Chart | null = null;
  if (birth) {
    try {
      born = chart(birth);
    } catch (e) {
      s.issues.push(`birth: ${e instanceof Error ? e.message : "could not be read."}`);
    }
  }

  // ---- Enneagram: core type, wing and tritype, as the source framework works them out
  const types = ranked(s.enneagram);
  const hasType = types[0][1] > 0;
  const core = hasType ? typeNumber(types[0][0]) : null;
  let wing: number | null = null;
  let tritype: number[] | null = null;
  if (core !== null) {
    const left = core === 1 ? 9 : core - 1, right = core === 9 ? 1 : core + 1;
    wing = (s.enneagram[`type${left}`] ?? 0) >= (s.enneagram[`type${right}`] ?? 0) ? left : right;
    // the strongest type in each centre
    tritype = ["gut", "heart", "head"].map((c) => typeNumber(types.find(([k]) => CENTERS[c].includes(typeNumber(k)))![0]));
  }
  const ennConfidence = confidence(s.enneagram);

  // ---- Instinct: the leading variant, then the next
  const instincts = ranked(s.instinct);
  const hasInstinct = instincts[0][1] > 0;
  const instinctConfidence = confidence(s.instinct);

  // ---- Spiral Dynamics: dominant, secondary, and the next level up as the one emerging
  const levels = ranked(s.spiral);
  const hasLevel = levels[0][1] > 0;
  const dominant = hasLevel ? levels[0][0] : null;
  const at = dominant ? SPIRAL_LEVELS.indexOf(dominant as (typeof SPIRAL_LEVELS)[number]) : -1;
  const spiralConfidence = confidence(s.spiral);

  // ---- Resonance: how the user is doing in each dimension now, the mean of what was answered.
  // The source framework also scores each dimension's "blueprint" from a birth chart; that half is not here.
  const resonance: Record<string, number | null> = {};
  for (const d of DIMENSIONS) resonance[d] = s.resonance[d].length ? Math.round(s.resonance[d].reduce((a, b) => a + b, 0) / s.resonance[d].length) : null;
  const known = DIMENSIONS.filter((d) => resonance[d] !== null).sort((a, b) => (resonance[a] as number) - (resonance[b] as number));
  const resonanceSettled = known.length === DIMENSIONS.length;

  return {
    id,
    enneagram: {
      settled: hasType && settled(RULES.enneagram, s.answered.enneagram, ennConfidence),
      type: core, name: core !== null ? TRAITS.enneagram[String(core)].name : null, wing,
      center: core !== null ? groupOf(CENTERS, core) : null, stance: core !== null ? groupOf(STANCES, core) : null, tritype,
      confidence: round(ennConfidence), answered: s.answered.enneagram, of: total("enneagram"), scores: s.enneagram,
    },
    instinct: {
      settled: hasInstinct && settled(RULES.instinct, s.answered.instinct, instinctConfidence),
      variant: hasInstinct ? instincts[0][0] : null, stack: hasInstinct ? `${instincts[0][0]}/${instincts[1][0]}` : null,
      confidence: round(instinctConfidence), answered: s.answered.instinct, of: total("instinct"), scores: s.instinct,
    },
    spiral: {
      settled: hasLevel && settled(RULES.spiral, s.answered.spiral, spiralConfidence),
      dominant, secondary: hasLevel && levels[1][1] > 0 ? levels[1][0] : null,
      emerging: dominant ? SPIRAL_LEVELS[Math.min(at + 1, SPIRAL_LEVELS.length - 1)] : null,
      name: dominant ? TRAITS.spiral[dominant].name : null,
      confidence: round(spiralConfidence), answered: s.answered.spiral, of: total("spiral"), scores: s.spiral,
    },
    resonance: {
      settled: resonanceSettled, scores: resonance,
      // a lowest and highest are only named once every dimension has been answered, so they are comparable
      lowest: resonanceSettled ? known[0] : null, highest: resonanceSettled ? known[known.length - 1] : null,
      answered: s.answered.resonance, of: total("resonance"),
    },
    chart: born,
    issues: s.issues,
  };
}
