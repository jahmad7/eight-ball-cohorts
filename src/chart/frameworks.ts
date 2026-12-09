// The six frameworks worked out from when and where someone was born. Each takes the same birth details and returns the same shape of
// result as the source framework's, with the differences noted beside each one.

import fs from "node:fs";
import path from "node:path";
import { FRAMEWORK_DIR } from "../framework.js";
import { ayanamsa, houseOf, houses, moment, norm, parseDate, positions, signOf, sunLongitude, ZODIAC_SIGNS, type Birth, type Position } from "./sky.js";

const dir = path.join(FRAMEWORK_DIR, "chart");
const load = <T>(file: string): T => JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")) as T;
const round = (n: number) => Math.round(n * 100) / 100;

// =====================================================================================
// Western astrology (tropical)
// =====================================================================================

const ASPECTS = [
  { type: "conjunction", angle: 0, orb: 8 }, { type: "opposition", angle: 180, orb: 8 }, { type: "trine", angle: 120, orb: 8 },
  { type: "square", angle: 90, orb: 7 }, { type: "sextile", angle: 60, orb: 6 },
] as const;

/** The western sign's element and mode, which are not in the source framework's result but follow directly from the sign. */
const ELEMENT = ["fire", "earth", "air", "water"] as const;
const MODE = ["cardinal", "fixed", "mutable"] as const;

export function western(birth: Birth) {
  const at = moment(birth);
  const planets = positions(at.instant);
  const sun = planets.find((p) => p.name === "Sun") as Position, moon = planets.find((p) => p.name === "Moon") as Position;

  const aspects: { planet1: string; planet2: string; type: string; orb: number }[] = [];
  for (let i = 0; i < planets.length; i++)
    for (let j = i + 1; j < planets.length; j++) {
      let apart = Math.abs(planets[i].longitude - planets[j].longitude);
      if (apart > 180) apart = 360 - apart;
      const hit = ASPECTS.find((a) => Math.abs(apart - a.angle) <= a.orb);
      if (hit) aspects.push({ planet1: planets[i].name, planet2: planets[j].name, type: hit.type, orb: round(Math.abs(apart - hit.angle)) });
    }

  // houses and the rising sign need the time of birth and the place
  const placed = at.timeKnown && birth.lat !== undefined && birth.lng !== undefined ? houses(at.instant, birth.lat, birth.lng) : null;
  return {
    sunSign: sun.sign,
    sunElement: ELEMENT[sun.signIndex % 4],
    sunMode: MODE[sun.signIndex % 3],
    // the Moon changes sign about every two and a half days, so without a birth time its sign can be wrong
    moonSign: moon.sign,
    moonSignCertain: at.timeKnown,
    risingSign: placed ? signOf(placed.ascendant).sign : null,
    ascendant: placed ? signOf(placed.ascendant) : null,
    midheaven: placed ? signOf(placed.midheaven) : null,
    planets: planets.map((p) => ({ name: p.name, sign: p.sign, degree: round(p.degree), house: placed ? houseOf(p.longitude, placed.cusps) : null, retrograde: p.retrograde, longitude: round(p.longitude) })),
    houses: placed ? placed.cusps.map((c, i) => ({ number: i + 1, ...signOf(c), cuspLongitude: round(c) })) : null,
    houseSystem: placed ? placed.system : null,
    aspects,
    birthTimeKnown: at.timeKnown,
  };
}

// =====================================================================================
// Vedic astrology (sidereal, Lahiri)
// =====================================================================================

const VEDIC_SIGNS = ["Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanu", "Makara", "Kumbha", "Meena"];
const NAKSHATRAS = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishtha", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];
const DASHA_ORDER = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"];
const DASHA_YEARS: Record<string, number> = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
const SPAN = 360 / 27;
const YEAR_MS = 365.25 * 86400_000;

function nakshatra(longitude: number) {
  const index = Math.floor(longitude / SPAN) % 27;
  return { name: NAKSHATRAS[index], pada: Math.min(Math.floor((longitude % SPAN) / (SPAN / 4)) + 1, 4), index };
}

/** The Vimshottari period someone is in on a given day, worked out from the Moon's place at birth, as the source framework does. */
function dasha(moonLongitude: number, birthDate: string, on: Date) {
  const born = Date.parse(birthDate);
  const first = DASHA_ORDER[nakshatra(moonLongitude).index % 9];
  let at = DASHA_ORDER.indexOf(first);
  let start = born, end = born + DASHA_YEARS[first] * (1 - (moonLongitude % SPAN) / SPAN) * YEAR_MS;
  for (let i = 0; i < 12 && on.getTime() >= end; i++) {
    at = (at + 1) % 9;
    start = end;
    end = start + DASHA_YEARS[DASHA_ORDER[at]] * YEAR_MS;
  }
  // the sub-period: the nine lords in turn from the major lord, each for its share of 120 years
  const through = (on.getTime() - start) / (end - start);
  let sub = DASHA_ORDER[at], upTo = 0;
  for (let i = 0; i < 9; i++) {
    const lord = DASHA_ORDER[(at + i) % 9];
    upTo += DASHA_YEARS[lord] / 120;
    if (through < upTo) { sub = lord; break; }
  }
  const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);
  return { majorPeriod: DASHA_ORDER[at], subPeriod: sub, startDate: day(start), endDate: day(end) };
}

export function vedic(birth: Birth, on = new Date()) {
  const at = moment(birth);
  const shift = ayanamsa(at.instant);
  const sidereal = positions(at.instant).map((p) => {
    const longitude = norm(p.longitude - shift);
    return { ...p, longitude, signIndex: Math.floor(longitude / 30), degree: longitude % 30 };
  });
  // The source framework's version stands the Sun's sign in for the rising sign. Here the rising sign is the real one
  // when the birth time and place are known, and is left empty when they are not.
  const rising = at.timeKnown && birth.lat !== undefined && birth.lng !== undefined ? norm(houses(at.instant, birth.lat, birth.lng).ascendant - shift) : null;
  const risingSign = rising === null ? null : Math.floor(rising / 30);
  const moon = sidereal.find((p) => p.name === "Moon") as Position;
  return {
    moonNakshatra: nakshatra(moon.longitude).name,
    moonNakshatraCertain: at.timeKnown,
    moonSign: VEDIC_SIGNS[moon.signIndex],
    ascendant: rising === null || risingSign === null ? null : { sign: VEDIC_SIGNS[risingSign], signWesternName: ZODIAC_SIGNS[risingSign], nakshatra: nakshatra(rising).name },
    currentDasha: dasha(moon.longitude, birth.date, on),
    planets: sidereal.map((p) => {
      const n = nakshatra(p.longitude);
      // whole-sign houses counted from the rising sign
      return { name: p.name, sign: VEDIC_SIGNS[p.signIndex], signWesternName: ZODIAC_SIGNS[p.signIndex], degree: round(p.degree), nakshatra: n.name, nakshatraPada: n.pada, house: risingSign === null ? null : ((p.signIndex - risingSign + 12) % 12) + 1, retrograde: p.retrograde };
    }),
    birthTimeKnown: at.timeKnown,
  };
}

// =====================================================================================
// Chinese astrology
// =====================================================================================

const ANIMALS = ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"];
const ELEMENTS = ["Wood", "Fire", "Earth", "Metal", "Water"];
const STEMS = ["Jia", "Yi", "Bing", "Ding", "Wu", "Ji", "Geng", "Xin", "Ren", "Gui"];
const BRANCHES = ["Zi", "Chou", "Yin", "Mao", "Chen", "Si", "Wu", "Wei", "Shen", "You", "Xu", "Hai"];
/** The month and day Chinese New Year fell on, 1900 to 2050, from the source framework's table. Someone born before it belongs to the year before. */
const NEW_YEAR = "0131 0219 0208 0129 0216 0204 0125 0213 0202 0122 0210 0130 0218 0206 0126 0214 0203 0123 0211 0201 0220 0208 0128 0216 0205 0125 0213 0202 0123 0210 0130 0217 0206 0126 0214 0204 0124 0211 0131 0219 0208 0127 0215 0205 0125 0213 0202 0122 0210 0129 0217 0206 0127 0214 0203 0124 0212 0131 0218 0208 0128 0215 0205 0125 0213 0202 0121 0209 0130 0217 0206 0127 0215 0203 0123 0211 0131 0218 0207 0128 0216 0205 0125 0213 0202 0220 0209 0129 0217 0206 0127 0215 0204 0123 0210 0131 0219 0207 0128 0216 0205 0124 0212 0201 0122 0209 0129 0218 0207 0126 0214 0203 0123 0210 0131 0219 0208 0128 0216 0205 0125 0212 0201 0122 0210 0129 0217 0206 0126 0213 0203 0123 0211 0131 0219 0208 0128 0215 0204 0124 0212 0201 0122 0210 0130 0217 0206 0126 0214 0202 0123".split(" ");

export function chinese(birth: Birth) {
  const { year: born, month, day } = parseDate(birth.date);
  const mark = NEW_YEAR[born - 1900];
  const before = mark !== undefined && (month < Number(mark.slice(0, 2)) || (month === Number(mark.slice(0, 2)) && day < Number(mark.slice(2))));
  const year = before ? born - 1 : born;
  const stem = (((year - 4) % 10) + 10) % 10, branch = (((year - 4) % 12) + 12) % 12;
  return {
    animal: ANIMALS[branch], element: ELEMENTS[Math.floor(stem / 2)], yinYang: year % 2 === 0 ? "Yang" : "Yin",
    heavenlyStem: STEMS[stem], earthlyBranch: BRANCHES[branch], yearPillar: `${STEMS[stem]} ${BRANCHES[branch]}`,
    // the table ends in 2050; later years are counted from 1 January
    newYearKnown: mark !== undefined,
  };
}

// =====================================================================================
// Numerology (Pythagorean)
// =====================================================================================

const LIFE_PATHS: Record<number, string> = { 1: "The Leader", 2: "The Peacemaker", 3: "The Creative", 4: "The Builder", 5: "The Adventurer", 6: "The Nurturer", 7: "The Seeker", 8: "The Powerhouse", 9: "The Humanitarian", 11: "The Visionary", 22: "The Master Builder", 33: "The Master Teacher" };
const digits = (n: number) => String(n).split("").reduce((sum, d) => sum + Number(d), 0);
/** Add the digits until one is left, keeping the master numbers 11, 22 and 33. */
function reduce(n: number): number {
  while (n > 9 && n !== 11 && n !== 22 && n !== 33) n = digits(n);
  return n;
}
function nameNumber(name: string, keep?: "vowels" | "consonants"): number {
  let total = 0;
  for (const ch of name.toUpperCase().replace(/[^A-Z]/g, "")) {
    const vowel = "AEIOU".includes(ch);
    if ((keep === "vowels" && !vowel) || (keep === "consonants" && vowel)) continue;
    // A to I are 1 to 9, J to R are 1 to 9, S to Z are 1 to 8
    total += ((ch.charCodeAt(0) - 65) % 9) + 1;
  }
  return reduce(total);
}

export function numerology(birth: Birth) {
  const { year, month, day } = parseDate(birth.date);
  // the month, day and year are each reduced first, then added and reduced again
  const lifePath = reduce(reduce(digits(month)) + reduce(digits(day)) + reduce(digits(year)));
  const name = (birth.name ?? "").trim();
  const hasName = /[a-z]/i.test(name);
  return {
    lifePath, lifePathDescription: LIFE_PATHS[lifePath] ?? "Unknown", birthday: reduce(day),
    // these three come from the name given at birth, and are left empty without one
    expression: hasName ? nameNumber(name) : null,
    soulUrge: hasName ? nameNumber(name, "vowels") : null,
    personality: hasName ? nameNumber(name, "consonants") : null,
  };
}

// =====================================================================================
// Human Design
// =====================================================================================

const GATES = load<{ gate: number; startDegree: number; endDegree: number }[]>("hd-gates.json");
const CHANNELS = load<{ gate1: number; gate2: number; center1: string; center2: string; name: string }[]>("hd-channels.json");
const CENTERS = load<Record<string, number[]>>("hd-centers.json");
/** The gate wheel starts 3.875 degrees on from the start of the zodiac: gate 41 begins at 2 degrees of Aquarius. */
const WHEEL_OFFSET = 3.875;
const MOTORS = ["Sacral", "SolarPlexus", "Heart", "Root"];
/** The bodies Human Design uses. With Earth and the south node added, that is thirteen for each of the two moments. */
const HD_BODIES = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto", "NorthNode"];

export type Activation = { planet: string; gate: number; line: number };

function gateOf(longitude: number): { gate: number; line: number } {
  const turned = norm(longitude - WHEEL_OFFSET);
  const entry = GATES.find((g) => turned >= g.startDegree && turned < g.endDegree) ?? GATES[GATES.length - 1];
  // a gate is 5.625 degrees wide and has six lines
  return { gate: entry.gate, line: Math.min(Math.floor((turned - entry.startDegree) / 0.9375) + 1, 6) };
}

function activations(instant: Date): Activation[] {
  const out: Activation[] = [];
  for (const p of positions(instant).filter((x) => HD_BODIES.includes(x.name))) {
    out.push({ planet: p.name, ...gateOf(p.longitude) });
    // Earth is opposite the Sun, and the south node opposite the north
    if (p.name === "Sun") out.push({ planet: "Earth", ...gateOf(p.longitude + 180) });
    if (p.name === "NorthNode") out.push({ planet: "SouthNode", ...gateOf(p.longitude + 180) });
  }
  return out;
}

/** The "design" moment: when the Sun was 88 degrees short of where it stood at birth, about 88 days earlier. */
function designInstant(birth: Date): Date {
  const target = norm(sunLongitude(birth) - 88);
  let at = birth.getTime() - 88 * 86400_000;
  for (let i = 0; i < 8; i++) {
    let short = target - sunLongitude(new Date(at));
    if (short > 180) short -= 360;
    if (short < -180) short += 360;
    // the Sun moves a little under a degree a day
    at += (short / 0.9856) * 86400_000;
  }
  return new Date(at);
}

/** True if any motor centre is joined to the Throat through defined channels. */
function motorReachesThroat(active: typeof CHANNELS): boolean {
  const links = new Map<string, Set<string>>();
  for (const ch of active) {
    links.set(ch.center1, (links.get(ch.center1) ?? new Set()).add(ch.center2));
    links.set(ch.center2, (links.get(ch.center2) ?? new Set()).add(ch.center1));
  }
  for (const motor of MOTORS) {
    const seen = new Set([motor]), queue = [motor];
    while (queue.length) {
      const here = queue.shift() as string;
      if (here === "Throat") return true;
      for (const next of links.get(here) ?? []) if (!seen.has(next)) { seen.add(next); queue.push(next); }
    }
  }
  return false;
}

export function humanDesign(birth: Birth) {
  const at = moment(birth);
  const personalityGates = activations(at.instant);
  const designGates = activations(designInstant(at.instant));
  const lit = new Set([...personalityGates, ...designGates].map((g) => g.gate));
  const active = CHANNELS.filter((ch) => lit.has(ch.gate1) && lit.has(ch.gate2));
  const defined = new Set(active.flatMap((ch) => [ch.center1, ch.center2]));
  const throat = motorReachesThroat(active);

  const type = defined.size === 0 ? "Reflector" : defined.has("Sacral") ? (throat ? "Manifesting Generator" : "Generator") : throat ? "Manifestor" : "Projector";
  const strategy = type === "Manifestor" ? "To Inform" : type === "Projector" ? "Wait for Invitation" : type === "Reflector" ? "Wait for Lunar Cycle" : "To Respond";
  const authority = type === "Reflector" ? "Lunar" : defined.has("SolarPlexus") ? "Emotional" : defined.has("Sacral") ? "Sacral" : defined.has("Spleen") ? "Splenic" : defined.has("Heart") ? "Ego" : defined.has("G") ? "Self-Projected" : "Mental/None";
  const find = (list: Activation[], planet: string) => list.find((g) => g.planet === planet) as Activation;

  return {
    type, strategy, authority,
    profile: `${find(personalityGates, "Sun").line}/${find(designGates, "Sun").line}`,
    definedCenters: [...defined],
    undefinedCenters: Object.keys(CENTERS).filter((c) => !defined.has(c)),
    channels: active.map((ch) => ({ gate1: ch.gate1, gate2: ch.gate2, name: ch.name })),
    personalityGates, designGates,
    incarnationCross: `${find(personalityGates, "Sun").gate}/${find(personalityGates, "Earth").gate} | ${find(designGates, "Sun").gate}/${find(designGates, "Earth").gate}`,
    // the Moon crosses a gate in about ten hours, so without a birth time the type itself can come out wrong
    birthTimeKnown: at.timeKnown,
  };
}

// =====================================================================================
// Gene Keys, read off the Human Design gates
// =====================================================================================

const KEYS = new Map(load<{ key: number; shadow: string; gift: string; siddhi: string }[]>("gene-keys.json").map((k) => [k.key, k]));
const keyOf = (gate: number) => {
  const k = KEYS.get(gate);
  return { geneKey: gate, shadow: k?.shadow ?? "Unknown", gift: k?.gift ?? "Unknown", siddhi: k?.siddhi ?? "Unknown" };
};

export function geneKeys(hd: { personalityGates: Activation[]; designGates: Activation[] }) {
  const gate = (list: Activation[], planet: string) => (list.find((g) => g.planet === planet) as Activation).gate;
  const seen = new Set<number>();
  return {
    activationSequence: {
      lifesWork: keyOf(gate(hd.personalityGates, "Sun")),
      evolution: keyOf(gate(hd.designGates, "Sun")),
      radiance: keyOf(gate(hd.personalityGates, "Earth")),
      purpose: keyOf(gate(hd.designGates, "Earth")),
    },
    allActivatedKeys: [...hd.personalityGates, ...hd.designGates].filter((g) => !seen.has(g.gate) && seen.add(g.gate)).map((g) => ({ ...keyOf(g.gate), planet: g.planet })),
  };
}
