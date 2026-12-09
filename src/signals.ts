// A signal map: rules that turn facts about a user (counts and flags worked out from their
// event data) into answers, so that many users can be answered in one pass without a model
// reading each one.
//
// A rule says: when these conditions hold, the data supports this answer, with this confidence.
//
//   { "name": "Never paused a recurring buy",
//     "when": [ { "fact": "recurring_buy_months", "is": ">=", "value": 6 },
//               { "fact": "recurring_buy_pauses", "is": "=", "value": 0 } ],
//     "answer": { "question": "AE_Q5", "ranked": ["opt_c"] },
//     "confidence": 0.5 }
//
// The map is written by whoever knows the product's events. Every rule is a hypothesis about
// what a behaviour means, and should be checked against people answering for themselves.

import { BY_ID } from "./framework.js";
import type { Answer } from "./scoring.js";

export type Condition = { fact: string; is: ">" | ">=" | "<" | "<=" | "=" | "!="; value: number | string | boolean };
export type Rule = { name: string; when: Condition[]; answer: { question: string; ranked?: string[]; chosen?: string }; confidence: number };
export type Facts = Record<string, number | string | boolean | null | undefined>;

/** Problems with a map, found before it is run: unknown questions or options, bad confidence, empty conditions. */
export function checkMap(rules: Rule[]): string[] {
  const problems: string[] = [];
  rules.forEach((r, i) => {
    const at = `Rule ${i + 1}${r?.name ? ` (${r.name})` : ""}`;
    const q = BY_ID.get(r?.answer?.question);
    if (!q) return void problems.push(`${at}: no question called ${r?.answer?.question}.`);
    const options = new Set(q.options.map((o) => o.id));
    const picked = q.kind === "ranking" ? r.answer.ranked ?? [] : r.answer.chosen ? [r.answer.chosen] : [];
    if (!picked.length) problems.push(`${at}: ${q.kind === "ranking" ? "give \"ranked\" with at least one option" : "give \"chosen\" with one option"} for ${q.id}.`);
    for (const id of picked) if (!options.has(id)) problems.push(`${at}: ${q.id} has no option ${id}. Options are ${[...options].join(", ")}.`);
    if (!(r.confidence > 0 && r.confidence <= 1)) problems.push(`${at}: confidence must be above 0 and at most 1.`);
    if (!Array.isArray(r.when) || !r.when.length) problems.push(`${at}: needs at least one condition under "when".`);
    for (const c of r.when ?? []) if (!c?.fact || ![">", ">=", "<", "<=", "=", "!="].includes(c.is)) problems.push(`${at}: each condition needs a "fact", an "is" (one of > >= < <= = !=) and a "value".`);
  });
  return problems;
}

function holds(c: Condition, facts: Facts): boolean {
  const have = facts[c.fact];
  // a fact that was not measured for this user supports nothing
  if (have === null || have === undefined || have === "") return false;
  if (c.is === "=") return String(have) === String(c.value);
  if (c.is === "!=") return String(have) !== String(c.value);
  const a = Number(have), b = Number(c.value);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  return c.is === ">" ? a > b : c.is === ">=" ? a >= b : c.is === "<" ? a < b : a <= b;
}

/**
 * The answers a user's facts support. When several rules speak to the same question, the most
 * confident one is used, since a question can only be answered once.
 */
export function answersFrom(facts: Facts, rules: Rule[]): Answer[] {
  const best = new Map<string, { rule: Rule; values: string }>();
  for (const rule of rules) {
    if (!rule.when.every((c) => holds(c, facts))) continue;
    const now = best.get(rule.answer.question);
    if (!now || rule.confidence > now.rule.confidence) best.set(rule.answer.question, { rule, values: rule.when.map((c) => `${c.fact} = ${facts[c.fact]}`).join(", ") });
  }
  return [...best.values()].map(({ rule, values }) => ({ ...rule.answer, confidence: rule.confidence, evidence: `${rule.name} (${values})` }));
}

/** Split one line of a CSV file, allowing quoted values with commas in them. */
function cells(line: string): string[] {
  const out: string[] = [];
  let cur = "", quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

/** Read a table of users and their facts from CSV text. The first column is the user's id. */
export function readTable(text: string): { id: string; facts: Facts }[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) throw new Error("The table needs a header row and at least one user.");
  const header = cells(lines[0]).map((h) => h.trim());
  return lines.slice(1).map((line, n) => {
    const row = cells(line);
    if (!row[0]?.trim()) throw new Error(`Row ${n + 2} has no id in its first column.`);
    const facts: Facts = {};
    header.slice(1).forEach((name, i) => {
      const raw = (row[i + 1] ?? "").trim();
      facts[name] = raw === "" ? null : raw === "true" ? true : raw === "false" ? false : Number.isFinite(Number(raw)) ? Number(raw) : raw;
    });
    return { id: row[0].trim(), facts };
  });
}
