// Cohorts: groups of users who share a result, and what that result suggests about reaching them.
// This layer is new. The source framework's quiz profiles one person at a time; this groups many.

import { MEANINGS } from "./chart/index.js";
import { PLAYBOOK, TRAITS, type Play } from "./framework.js";
import type { Profile } from "./profile.js";

/** The ways users can be grouped. Each reads one settled result from a profile. */
export const LENSES = {
  motivation: { about: "Enneagram core type: what drives them. Nine cohorts.", read: (p: Profile) => (p.enneagram.settled ? `type${p.enneagram.type}` : null) },
  stance: { about: "How they go after what they want: assertive, compliant or withdrawn. Three cohorts.", read: (p: Profile) => (p.enneagram.settled ? p.enneagram.stance : null) },
  center: { about: "Where they decide from: gut, heart or head. Three cohorts.", read: (p: Profile) => (p.enneagram.settled ? p.enneagram.center : null) },
  values: { about: "Spiral Dynamics dominant level: the worldview they judge offers by. Up to eight cohorts.", read: (p: Profile) => (p.spiral.settled ? p.spiral.dominant : null) },
  focus: { about: "Enneagram instinct: security, intensity or belonging. Three cohorts.", read: (p: Profile) => (p.instinct.settled ? p.instinct.variant : null) },
  need: { about: "Their lowest Resonance dimension: where they most want things to be better. Seven cohorts.", read: (p: Profile) => (p.resonance.settled ? p.resonance.lowest : null) },
  // ---- from birth details
  sun_sign: { about: "Western Sun sign. Needs a birth date. Twelve cohorts.", read: (p: Profile) => slug(p.chart?.western.sunSign) },
  sun_element: { about: "Element of the Sun sign: fire, earth, air or water. Needs a birth date. Four cohorts.", read: (p: Profile) => p.chart?.western.sunElement ?? null },
  moon_sign: { about: "Western Moon sign. Needs a birth date, time and time zone. Twelve cohorts.", read: (p: Profile) => (p.chart?.basis.time ? slug(p.chart.western.moonSign) : null) },
  rising_sign: { about: "Western rising sign. Needs a birth date, time, time zone and place. Twelve cohorts.", read: (p: Profile) => slug(p.chart?.western.risingSign) },
  nakshatra: { about: "Vedic Moon nakshatra. Needs a birth date, time and time zone. Twenty-seven cohorts.", read: (p: Profile) => (p.chart?.basis.time ? slug(p.chart.vedic.moonNakshatra) : null) },
  chinese_animal: { about: "Chinese zodiac animal. Needs a birth date. Twelve cohorts.", read: (p: Profile) => slug(p.chart?.chinese.animal) },
  chinese_element: { about: "Chinese zodiac element. Needs a birth date. Five cohorts.", read: (p: Profile) => slug(p.chart?.chinese.element) },
  life_path: { about: "Numerology life path number. Needs a birth date. Twelve cohorts.", read: (p: Profile) => (p.chart ? String(p.chart.numerology.lifePath) : null) },
  hd_type: { about: "Human Design type. Needs a birth date, time and time zone. Five cohorts.", read: (p: Profile) => (p.chart?.basis.time ? slug(p.chart.humanDesign.type) : null) },
  hd_authority: { about: "Human Design authority: how they are said to decide. Needs a birth date, time and time zone. Seven cohorts.", read: (p: Profile) => (p.chart?.basis.time ? slug(p.chart.humanDesign.authority) : null) },
  hd_profile: { about: "Human Design profile, such as 1/3. Needs a birth date, time and time zone. Twelve cohorts.", read: (p: Profile) => (p.chart?.basis.time ? p.chart.humanDesign.profile.replace("/", "-") : null) },
} as const;

/** A value as it appears in a cohort name: lower case, hyphens for spaces and slashes. */
function slug(value: string | null | undefined): string | null {
  return value ? value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") : null;
}

/** Find the entry of a meanings table whose name gives this slug. */
function entry<T>(table: Record<string, T>, value: string, also = (k: string) => k): { name: string; meaning: T } | null {
  const name = Object.keys(table).find((k) => slug(also(k)) === value);
  return name ? { name, meaning: table[name] } : null;
}

/** What the source framework's interpretation tables say about a chart result. */
function chartMeaning(lens: string, value: string): { name: string; meaning: unknown } | null {
  switch (lens) {
    case "sun_sign": case "moon_sign": case "rising_sign": return entry(MEANINGS.western.signs, value);
    case "nakshatra": return entry(MEANINGS.vedic.nakshatras, value);
    case "chinese_animal": return entry(MEANINGS.chinese.animals, value);
    case "chinese_element": return entry(MEANINGS.chinese.elements, value);
    case "life_path": return entry(MEANINGS.numerology.lifePaths, value);
    case "hd_type": return entry(MEANINGS.humanDesign.types, value);
    // the table says "Sacral Authority"; results say "Sacral", "Mental/None", "Lunar"
    case "hd_authority": return entry(MEANINGS.humanDesign.authorities, value === "mental-none" ? "mental" : value, (k) => k.replace(/ Authority$/, ""));
    case "sun_element": return ["fire", "earth", "air", "water"].includes(value) ? { name: `${value[0].toUpperCase()}${value.slice(1)} signs`, meaning: null } : null;
    case "hd_profile": return /^[1-6]-[1-6]$/.test(value) ? { name: value.replace("-", "/"), meaning: null } : null;
    default: return null;
  }
}

export type Lens = keyof typeof LENSES;
export const isLens = (s: string): s is Lens => s in LENSES;

export const UNASSIGNED = "unassigned";

/** The cohort a profile falls in under the given lenses, or "unassigned" if any of them is not settled. */
export function cohortOf(profile: Profile, by: Lens[]): string {
  const parts: string[] = [];
  for (const lens of by) {
    const value = LENSES[lens].read(profile);
    if (!value) return UNASSIGNED;
    parts.push(`${lens}:${value}`);
  }
  return parts.join("+");
}

/** What a cohort name means and how to reach it, one entry per lens in the name. */
export type Part = { lens: string; value: string; label: string; known: boolean; play: Play | null; trait: unknown };

export function describe(cohort: string): Part[] {
  if (cohort === UNASSIGNED) return [];
  return cohort.split("+").map((part) => {
    const [lens, value = ""] = part.split(":");
    const plays = PLAYBOOK[lens] as Record<string, Play> | undefined;
    const play = plays?.[value] ?? null;
    const born = chartMeaning(lens, value);
    const trait = lens === "motivation" ? TRAITS.enneagram[value.replace("type", "")] : lens === "values" ? TRAITS.spiral[value] : lens === "focus" ? TRAITS.instincts[value.toUpperCase()] : born?.meaning ?? null;
    return { lens, value, label: play?.label ?? born?.name ?? value, known: isLens(lens) && (!!play || !!born), play, trait: trait ?? null };
  });
}

export type CohortRow = {
  cohort: string;
  label: string;
  size: number;
  /** Share of all users given, 0 to 1. */
  share: number;
  /** Mean confidence of the results the cohort is built on, 0 to 1. */
  confidence: number;
  members: string[];
  /** How to reach the cohort, for lenses that have a playbook entry. The behavioural lenses do; the birth-chart ones do not. */
  reach: { lens: string; value: string; label: string; wants: string; reach: string; avoid: string }[];
  /** What the frameworks say about the cohort, for each lens that has a description. */
  meaning: { lens: string; value: string; label: string; says: unknown }[];
};

export type CohortReport = {
  by: Lens[];
  users: number;
  assigned: number;
  /** Why the unassigned users could not be placed. */
  unassigned: { size: number; members: string[]; why: string };
  cohorts: CohortRow[];
  note: string;
};

/** How firmly a profile sits in its cohort under a lens. Chart results are calculated, not inferred, so they count as 1. */
const confidenceUnder = (p: Profile, lens: Lens) =>
  lens === "values" ? p.spiral.confidence : lens === "focus" ? p.instinct.confidence : ["motivation", "stance", "center"].includes(lens) ? p.enneagram.confidence : 1;

/** Group users into cohorts and say what each cohort is, how big it is, and how to reach it. */
export function report(profiles: Profile[], by: Lens[] = ["motivation"], minSize = 1): CohortReport {
  const groups = new Map<string, Profile[]>();
  for (const p of profiles) {
    const key = cohortOf(p, by);
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  const left = groups.get(UNASSIGNED) ?? [];
  groups.delete(UNASSIGNED);
  // cohorts too small to act on are folded into the unassigned group
  const small: Profile[] = [];
  const rows: CohortRow[] = [];
  for (const [cohort, members] of groups) {
    if (members.length < minSize) {
      small.push(...members);
      continue;
    }
    const about = describe(cohort);
    const sure = members.reduce((sum, p) => sum + by.reduce((s, lens) => s + confidenceUnder(p, lens), 0) / by.length, 0) / members.length;
    rows.push({
      cohort,
      label: about.map((a) => a.label).join(" · "),
      size: members.length,
      share: Math.round((members.length / profiles.length) * 1000) / 1000,
      confidence: Math.round(sure * 100) / 100,
      members: members.map((p) => p.id),
      reach: about.filter((a) => a.play).map((a) => ({ lens: a.lens, value: a.value, ...(a.play as Play) })),
      meaning: about.filter((a) => a.trait).map((a) => ({ lens: a.lens, value: a.value, label: a.label, says: a.trait })),
    });
  }
  rows.sort((a, b) => b.size - a.size || a.cohort.localeCompare(b.cohort));
  const out = [...left, ...small];
  return {
    by,
    users: profiles.length,
    assigned: profiles.length - out.length,
    unassigned: {
      size: out.length,
      members: out.map((p) => p.id),
      why: out.length
        ? `${left.length} could not be placed under ${by.join(" and ")}: too little evidence from their answers, or birth details missing for a lens that needs them${small.length ? `; ${small.length} were in cohorts smaller than ${minSize}` : ""}.`
        : "",
    },
    cohorts: rows,
    note: String(PLAYBOOK.note),
  };
}
