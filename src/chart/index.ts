// A person's chart: all six birth-data frameworks from one set of birth details.

import fs from "node:fs";
import path from "node:path";
import { FRAMEWORK_DIR } from "../framework.js";
import { chinese, geneKeys, humanDesign, numerology, vedic, western } from "./frameworks.js";
import { moment, type Birth } from "./sky.js";

export type { Birth } from "./sky.js";

const file = path.join(FRAMEWORK_DIR, "chart", "meanings.json");
/** What each chart result means, from the source framework's interpretation tables. */
export const MEANINGS = JSON.parse(fs.readFileSync(file, "utf8")) as {
  western: { signs: Record<string, { purposeExpression: string; shadowExpression: string }>; planets: Record<string, unknown>; houses: Record<string, unknown>; aspects: Record<string, string> };
  vedic: { nakshatras: Record<string, { deity: string; motivation: string; purposeTheme: string }>; dashaLords: Record<string, { periodTheme: string }> };
  numerology: { lifePaths: Record<string, { purposeCall: string; shadow: string }>; expressionNumbers: Record<string, string>; soulUrgeNumbers: Record<string, string>; personalityNumbers: Record<string, string> };
  chinese: { animals: Record<string, { purposeArchetype: string; strengths: string; shadow: string }>; elements: Record<string, { expression: string }> };
  humanDesign: { gates: Record<string, unknown>; types: Record<string, { purposeExpression: string; strategy: string }>; authorities: Record<string, string> };
};

export type Chart = {
  /** How much of the chart can be relied on, given which birth details were supplied. */
  basis: { date: true; time: boolean; place: boolean; name: boolean };
  /** Plain statements of what is uncertain or missing, and why. */
  notes: string[];
  western: ReturnType<typeof western>;
  vedic: ReturnType<typeof vedic>;
  chinese: ReturnType<typeof chinese>;
  numerology: ReturnType<typeof numerology>;
  humanDesign: ReturnType<typeof humanDesign>;
  geneKeys: ReturnType<typeof geneKeys>;
};

/** Work out all six frameworks. `on` is the day the Vedic period is read for; it defaults to today. */
export function chart(birth: Birth, on = new Date()): Chart {
  const at = moment(birth);
  const place = birth.lat !== undefined && birth.lng !== undefined;
  if (birth.lat !== undefined && (birth.lat < -90 || birth.lat > 90)) throw new Error("Latitude must be between -90 and 90.");
  if (birth.lng !== undefined && (birth.lng < -180 || birth.lng > 180)) throw new Error("Longitude must be between -180 and 180.");
  const hd = humanDesign(birth);
  const notes: string[] = [];
  if (at.note) notes.push(at.note);
  if (!at.timeKnown) notes.push("Without a birth time the Moon's sign and nakshatra may be wrong, and the Human Design type, authority, profile and Gene Keys are unreliable. The Sun sign, Chinese sign and life path are not affected.");
  if (at.timeKnown && !place) notes.push("Without the latitude and longitude of the birthplace there is no rising sign, no midheaven and no houses.");
  if (!/[a-z]/i.test(birth.name ?? "")) notes.push("Without the name given at birth, numerology has a life path and birthday number only.");
  return {
    basis: { date: true, time: at.timeKnown, place, name: /[a-z]/i.test(birth.name ?? "") },
    notes,
    western: western(birth), vedic: vedic(birth, on), chinese: chinese(birth), numerology: numerology(birth), humanDesign: hd, geneKeys: geneKeys(hd),
  };
}
