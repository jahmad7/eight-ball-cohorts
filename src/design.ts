// Designing cohorts. The lenses measure; this is for deciding what the groups are.
//
// Two tools for an agent working out how many cohorts a user base has and what to call them:
//   explore   what the profiles show: how each lens splits the users, and which combinations occur
//   assign    place users into cohorts the agent has defined, and say where the definitions fall short
//
// A definition is a named cohort and a rule over the lenses:
//   { "id": "stackers", "name": "Stackers", "about": "Buy on a schedule and never look",
//     "match": { "values": ["blue"], "focus": ["sp"] } }
// A user matches when, for every lens in "match", their value is one of those listed.
// Definitions are tried in order and the first match wins, so put the most specific first.

import { describe, isLens, LENSES, type Lens } from "./cohorts.js";
import type { Play } from "./framework.js";
import type { Profile } from "./profile.js";

export type Definition = { id: string; name: string; about?: string; match: Record<string, string[]> };

const top = (scores: Record<string, number>): string | null => {
  const ranked = Object.entries(scores).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  if (!ranked.length || (ranked[1] && ranked[1][1] === ranked[0][1])) return null;
  return ranked[0][0];
};

/**
 * A user's value under a lens. "settled" when the evidence meets the framework's own bar;
 * "leaning" when there is some evidence and one trait leads, but not enough to settle.
 */
export function reading(p: Profile, lens: Lens): { value: string; how: "settled" | "leaning" } | null {
  const settled = LENSES[lens].read(p);
  if (settled) return { value: settled, how: "settled" };
  const lean = lens === "values" ? top(p.spiral.scores) : lens === "motivation" ? top(p.enneagram.scores) : lens === "focus" ? top(p.instinct.scores) : null;
  return lean ? { value: lean, how: "leaning" } : null;
}

const share = (n: number, of: number) => (of ? Math.round((n / of) * 1000) / 1000 : 0);

/** What the profiles show, lens by lens and for pairs of lenses, so the groups can be designed from the data. */
export function explore(profiles: Profile[]) {
  const total = profiles.length;
  const used = (Object.keys(LENSES) as Lens[]).filter((lens) => profiles.some((p) => reading(p, lens)));
  const lenses = used.map((lens) => {
    const values = new Map<string, { settled: number; leaning: number }>();
    for (const p of profiles) {
      const r = reading(p, lens);
      if (!r) continue;
      const row = values.get(r.value) ?? { settled: 0, leaning: 0 };
      row[r.how]++;
      values.set(r.value, row);
    }
    const rows = [...values].map(([value, n]) => ({ value, label: describe(`${lens}:${value}`)[0].label, ...n, share: share(n.settled + n.leaning, total) })).sort((a, b) => b.settled + b.leaning - (a.settled + a.leaning));
    const settled = rows.reduce((s, r) => s + r.settled, 0), leaning = rows.reduce((s, r) => s + r.leaning, 0);
    return { lens, about: LENSES[lens].about, settled, leaning, none: total - settled - leaning, values: rows };
  });
  // which combinations of two lenses actually occur, counting settled and leaning readings alike
  const pairs: { by: [Lens, Lens]; covered: number; cells: { cohort: string; size: number; share: number }[] }[] = [];
  for (let i = 0; i < used.length; i++) for (let j = i + 1; j < used.length; j++) {
    const cells = new Map<string, number>();
    for (const p of profiles) {
      const a = reading(p, used[i]), b = reading(p, used[j]);
      if (a && b) cells.set(`${used[i]}:${a.value}+${used[j]}:${b.value}`, (cells.get(`${used[i]}:${a.value}+${used[j]}:${b.value}`) ?? 0) + 1);
    }
    const covered = [...cells.values()].reduce((s, n) => s + n, 0);
    if (covered) pairs.push({ by: [used[i], used[j]], covered, cells: [...cells].map(([cohort, size]) => ({ cohort, size, share: share(size, total) })).sort((a, b) => b.size - a.size).slice(0, 15) });
  }
  pairs.sort((a, b) => b.covered - a.covered);
  const nothing = profiles.filter((p) => !used.some((lens) => reading(p, lens))).length;
  return {
    users: total,
    withNoReading: nothing,
    lenses,
    pairs: pairs.slice(0, 6),
    note: "Settled means the evidence meets the framework's bar. Leaning means one trait leads on thinner evidence. Design cohorts around the lenses that cover most users; a lens that covers few cannot carry a cohort.",
  };
}

/** Mistakes in a set of definitions, found before they are used. */
export function checkDefinitions(defs: Definition[]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  defs.forEach((d, i) => {
    const at = `Cohort ${i + 1}${d?.id ? ` (${d.id})` : ""}`;
    if (!d?.id || !d?.name) problems.push(`${at}: needs an "id" and a "name".`);
    if (d?.id && seen.has(d.id)) problems.push(`${at}: the id ${d.id} is used twice.`);
    seen.add(d?.id);
    const lenses = Object.keys(d?.match ?? {});
    if (!lenses.length) problems.push(`${at}: needs a "match" with at least one lens.`);
    for (const lens of lenses) {
      if (!isLens(lens)) { problems.push(`${at}: no lens called ${lens}. Choose from ${Object.keys(LENSES).join(", ")}.`); continue; }
      const values = d.match[lens];
      if (!Array.isArray(values) || !values.length) { problems.push(`${at}: "${lens}" needs a list of values.`); continue; }
      for (const v of values) if (!describe(`${lens}:${v}`)[0].known) problems.push(`${at}: ${lens} has no value "${v}". Run: describe ${lens}:<value>, or explore to see the values in your data.`);
    }
  });
  return problems;
}

/** Place users into defined cohorts. With leaning on, a leading trait counts where the result is not settled. */
export function assign(profiles: Profile[], defs: Definition[], leaning: boolean) {
  const total = profiles.length;
  const rows = defs.map((d) => ({ def: d, members: [] as string[], settled: 0, leaning: 0 }));
  const unmatched: Profile[] = [], unassigned: string[] = [];
  const overlaps = new Map<string, number>();
  const lensesUsed = [...new Set(defs.flatMap((d) => Object.keys(d.match)))] as Lens[];

  for (const p of profiles) {
    const hits: { at: number; lean: boolean }[] = [];
    defs.forEach((d, at) => {
      let lean = false;
      for (const [lens, values] of Object.entries(d.match)) {
        const r = reading(p, lens as Lens);
        if (!r || (r.how === "leaning" && !leaning) || !values.includes(r.value)) return;
        if (r.how === "leaning") lean = true;
      }
      hits.push({ at, lean });
    });
    if (hits.length) {
      const first = hits[0];
      rows[first.at].members.push(p.id);
      rows[first.at][first.lean ? "leaning" : "settled"]++;
      if (hits.length > 1) {
        const key = hits.slice(0, 2).map((h) => defs[h.at].id).join(" + ");
        overlaps.set(key, (overlaps.get(key) ?? 0) + 1);
      }
    } else if (lensesUsed.some((lens) => { const r = reading(p, lens); return r && (leaning || r.how === "settled"); })) unmatched.push(p);
    else unassigned.push(p.id);
  }

  // what the unmatched users look like, so the definitions can be extended to cover them
  const gaps = new Map<string, number>();
  for (const p of unmatched) {
    const key = lensesUsed.map((lens) => { const r = reading(p, lens); return r && (leaning || r.how === "settled") ? `${lens}:${r.value}` : null; }).filter(Boolean).join("+");
    gaps.set(key, (gaps.get(key) ?? 0) + 1);
  }

  const cohorts = rows.map(({ def, members, settled, leaning: lean }) => ({
    id: def.id, name: def.name, about: def.about ?? "", match: def.match,
    size: members.length, share: share(members.length, total), settled, leaning: lean, members,
    reach: Object.entries(def.match).flatMap(([lens, values]) => values.map((v) => describe(`${lens}:${v}`)[0]).filter((part) => part.play).map((part) => ({ lens, value: part.value, ...(part.play as Play) }))),
  }));
  const placed = cohorts.reduce((s, c) => s + c.size, 0);
  const warnings: string[] = [];
  for (const c of cohorts) {
    if (!c.size) warnings.push(`${c.name} is empty. Nobody in this data fits its rule.`);
    else if (c.share < 0.02 && total >= 100) warnings.push(`${c.name} holds under 2% of users. It may be too small to act on.`);
    if (c.share > 0.4) warnings.push(`${c.name} holds ${(c.share * 100).toFixed(0)}% of users. It may be two cohorts; look at a second lens inside it.`);
    if (c.size && c.leaning > c.settled) warnings.push(`${c.name} rests mostly on leanings, not settled results. Treat it as tentative.`);
  }
  if (unmatched.length > total * 0.1) warnings.push(`${unmatched.length} users have a reading but fit no cohort. See "unmatched" for what they look like.`);
  if (overlaps.size) warnings.push("Some users fit more than one cohort and went to the first. See \"overlaps\".");

  return {
    users: total, placed, leaningCounted: leaning,
    cohorts,
    unmatched: { size: unmatched.length, members: unmatched.map((p) => p.id), looksLike: [...gaps].map(([reading, size]) => ({ reading, size })).sort((a, b) => b.size - a.size).slice(0, 12), why: "These users have a reading on the lenses used, but no cohort's rule covers it." },
    unassigned: { size: unassigned.length, members: unassigned, why: leaning ? "No evidence on any lens the cohorts use." : "Not settled on any lens the cohorts use. Run with --leaning to count leading traits too." },
    overlaps: [...overlaps].map(([cohorts, users]) => ({ cohorts, users })).sort((a, b) => b.users - a.users),
    warnings,
  };
}
