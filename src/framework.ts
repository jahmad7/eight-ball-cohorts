// The framework itself: the questions, what each answer is evidence for, the trait descriptions,
// and the starting points for reaching each cohort. All of it is data under framework/.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export type FrameworkName = "enneagram" | "instinct" | "spiral" | "resonance";

export type Option = {
  id: string;
  label: string;
  description?: string;
  /** For ranking questions: the trait this option is evidence for. */
  indicates?: string | null;
  /** For resonance questions: how well this option says the user is doing, 0 to 100. */
  score?: number;
};

export type Question = {
  id: string;
  framework: FrameworkName;
  kind: "ranking" | "scenario";
  text: string;
  options: Option[];
  weights?: Record<string, Record<string, number>>;
  crossWeights?: Record<string, Record<string, number>>;
  dimension?: string;
  facet?: string;
};

export type Play = { label: string; wants: string; reach: string; avoid: string };

/** The folder holding the framework data: the nearest "framework" folder at or above this file. */
function findRoot(): string {
  let dir = path.dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 5; i++) {
    const here = path.join(dir, "framework");
    if (fs.existsSync(path.join(here, "questions.json"))) return here;
    dir = path.dirname(dir);
  }
  throw new Error("The framework data folder is missing. It should sit beside this program as \"framework\".");
}

export const FRAMEWORK_DIR = findRoot();
const root = FRAMEWORK_DIR;
const load = <T>(file: string): T => JSON.parse(fs.readFileSync(path.join(root, file), "utf8")) as T;

const bank = load<{ version: string; source: string; questions: Question[] }>("questions.json");

export const VERSION = bank.version;
export const SOURCE = bank.source;
export const QUESTIONS: Question[] = bank.questions;
export const BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));

export const TRAITS = load<{
  enneagram: Record<string, { name: string; coreFear: string; coreDesire: string; atBest: string; underStress: string; blindSpot: string; growthPath: string; purposeTheme: string }>;
  wings: Record<string, string>;
  instincts: Record<string, { label: string; purposeLens: string }>;
  spiral: Record<string, { name: string; worldview: string; purposeExpression: string; blindSpot: string; transitionTo: string }>;
}>("traits.json");

export const PLAYBOOK = load<{ note: string } & Record<string, Record<string, Play> | string>>("playbook.json");

export const ENNEAGRAM_TYPES = ["type1", "type2", "type3", "type4", "type5", "type6", "type7", "type8", "type9"] as const;
export const INSTINCTS = ["sp", "sx", "so"] as const;
/** Spiral Dynamics levels in developmental order. */
export const SPIRAL_LEVELS = ["beige", "purple", "red", "blue", "orange", "green", "yellow", "turquoise"] as const;
/** Resonance dimensions in the source framework's order, body to abundance. */
export const DIMENSIONS = ["body", "heart", "energy", "connection", "mind", "spirit", "abundance"] as const;

export const questionsFor = (framework?: string) => (framework ? QUESTIONS.filter((q) => q.framework === framework) : QUESTIONS);
