#!/usr/bin/env node
// The command line: everything an agent needs to read the framework, score users and build cohorts.

import fs from "node:fs";
import { isLens, LENSES, report, describe, type Lens } from "./cohorts.js";
import { PLAYBOOK, QUESTIONS, SOURCE, TRAITS, VERSION, questionsFor } from "./framework.js";
import { GUIDE } from "./guide.js";
import { chart, MEANINGS } from "./chart/index.js";
import { BirthShape, readUsers } from "./input.js";
import { assign, checkDefinitions, explore, type Definition } from "./design.js";
import { buildProfile } from "./profile.js";
import { answersFrom, checkMap, readTable, type Facts, type Rule } from "./signals.js";

const HELP = `eight-ball: turn what you know about your users into personality profiles and cohorts

Reading the framework
  eight-ball guide                      How to answer the questions from a user's data. Start here.
  eight-ball questions [framework]      The questions, as JSON. framework: enneagram, instinct, spiral, resonance
  eight-ball traits                     What each Enneagram type, instinct and Spiral level looks like, as JSON
  eight-ball template [framework]       An empty answer sheet for one user, to fill in

Scoring
  eight-ball score <file>               Profiles for the users in a JSON file ("-" reads standard input)
  eight-ball cohorts <file> [options]   Group the users in a JSON file into cohorts
      --by <lenses>                       Comma-separated: ${Object.keys(LENSES).join(", ")}. Default: motivation
      --min-size <n>                      Fold cohorts smaller than n into "unassigned". Default: 1
      --text                              A readable summary; without it, JSON
  eight-ball describe <cohort>          What a cohort means and how to reach it, such as motivation:type3

Designing your own cohorts
  eight-ball explore <file>             What the profiles show: how each lens splits your users and which combinations occur
  eight-ball assign <file> --def <definitions>
                                          Place users into cohorts you have defined, and show where the definitions fall short
      --leaning                           Also count a leading trait where the result is not settled
      --text                              A readable summary; without it, JSON

Many users at once
  eight-ball signals <table> --map <map>
                                          Turn a table of users and facts (CSV or JSON) into answers, using a map of rules
      --summary                           How many users each rule reaches and how many end up settled; run this first

Birth charts
  eight-ball chart <file>               The six birth-chart frameworks from birth details in a JSON file
  eight-ball chart <date> [time zone lat lng]
                                          The same, straight from the command line: 1990-05-15 14:30 America/New_York 40.71 -74.01
      --only <framework>                  Just one: western, vedic, chinese, numerology, human_design, gene_keys
  eight-ball meanings <framework>       What chart results mean: western, vedic, numerology, chinese, human_design

Other
  eight-ball version

Nothing is sent anywhere. Everything runs on this machine.`;

function fail(message: string): never {
  console.error(`eight-ball: ${message}`);
  process.exit(1);
}

function readJson(file: string | undefined): unknown {
  if (!file) fail("give a JSON file of users, or - to read standard input. See eight-ball guide for the format.");
  let text: string;
  try {
    text = fs.readFileSync(file === "-" ? 0 : file, "utf8");
  } catch {
    fail(`could not read ${file}.`);
  }
  try {
    return JSON.parse(text);
  } catch {
    // one user per line is also accepted
    try {
      return text.split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
    } catch {
      fail(`${file} is not JSON.`);
    }
  }
}

function flag(args: string[], name: string): string | undefined {
  const at = args.indexOf(name);
  return at >= 0 ? args[at + 1] : undefined;
}

const print = (value: unknown) => console.log(JSON.stringify(value, null, 2));

async function main() {
  const [command, ...args] = process.argv.slice(2);
  switch (command) {
    case undefined:
    case "help":
    case "--help":
    case "-h":
      console.log(HELP);
      return;
    case "version":
    case "--version":
      console.log(`Eight Ball Cohorts 0.1.0, framework version ${VERSION} (${SOURCE})`);
      return;
    case "guide":
      console.log(GUIDE);
      return;
    case "questions":
      if (args[0] && !questionsFor(args[0]).length) fail(`no framework called ${args[0]}. Choose enneagram, instinct, spiral or resonance.`);
      print(questionsFor(args[0]).map(({ weights, crossWeights, ...q }) => q));
      return;
    case "traits":
      print(TRAITS);
      return;
    case "template":
      print({
        id: "an-id-that-is-not-a-name-or-email",
        answers: questionsFor(args[0]).map((q) => (q.kind === "ranking"
          ? { question: q.id, ranked: [], confidence: 0, evidence: "" }
          : { question: q.id, chosen: "", confidence: 0, evidence: "" })),
        birth: { date: "YYYY-MM-DD", time: "HH:MM", timezone: "Area/City", lat: 0, lng: 0 },
      });
      return;
    case "score": {
      let users;
      try { users = readUsers(readJson(args[0])); } catch (e) { fail((e as Error).message); }
      print(users.map((u) => buildProfile(u.id, u.answers, u.birth)));
      return;
    }
    case "cohorts": {
      const by = (flag(args, "--by") ?? "motivation").split(",").map((s) => s.trim()).filter(Boolean);
      const wrong = by.filter((b) => !isLens(b));
      if (wrong.length) fail(`no lens called ${wrong.join(", ")}. Choose from ${Object.keys(LENSES).join(", ")}.`);
      const minSize = Math.max(1, parseInt(flag(args, "--min-size") ?? "1") || 1);
      let users;
      try { users = readUsers(readJson(args.find((a) => !a.startsWith("--") && a !== flag(args, "--by") && a !== flag(args, "--min-size")))); } catch (e) { fail((e as Error).message); }
      const result = report(users.map((u) => buildProfile(u.id, u.answers, u.birth)), by as Lens[], minSize);
      if (!args.includes("--text")) return print(result);
      console.log(`${result.users} users, ${result.assigned} placed, ${result.unassigned.size} unassigned. Grouped by ${result.by.join(" and ")}.\n`);
      for (const c of result.cohorts) {
        console.log(`${c.label}  (${c.cohort})`);
        console.log(`  ${c.size} ${c.size === 1 ? "user" : "users"}, ${(c.share * 100).toFixed(1)}% of all, confidence ${c.confidence}`);
        for (const r of c.reach) console.log(`  Wants: ${r.wants}\n  Reach: ${r.reach}\n  Avoid: ${r.avoid}`);
        // birth-chart cohorts have no playbook entry; show what the framework says about them
        for (const m of c.meaning.filter((x) => !c.reach.some((r) => r.lens === x.lens))) console.log(`  ${m.label}: ${typeof m.says === "string" ? m.says : Object.values(m.says as Record<string, string>).join(" ")}`);
        console.log("");
      }
      if (result.unassigned.size) console.log(`Unassigned: ${result.unassigned.why}`);
      console.log(`\n${result.note}`);
      return;
    }
    case "describe": {
      if (!args[0]) fail("name a cohort, such as motivation:type3 or stance:assertive+values:orange.");
      const about = describe(args[0]);
      if (!about.length || about.some((a) => !a.known)) fail(`${args[0]} is not a cohort. Names look like motivation:type3. Lenses: ${Object.keys(LENSES).join(", ")}.`);
      print({ cohort: args[0], parts: about, note: PLAYBOOK.note });
      return;
    }
    case "explore": {
      let users;
      try { users = readUsers(readJson(args[0])); } catch (e) { fail((e as Error).message); }
      print(explore(users.map((u) => buildProfile(u.id, u.answers, u.birth))));
      return;
    }
    case "assign": {
      const defFile = flag(args, "--def");
      const file = args.find((a) => !a.startsWith("--") && a !== defFile);
      if (!defFile || !file) fail("give a file of users and your definitions: eight-ball assign users.json --def cohorts.json. See the eight-ball skill, references/designing-cohorts.md.");
      const raw = readJson(defFile);
      const defs = (Array.isArray(raw) ? raw : (raw as { cohorts?: unknown })?.cohorts) as Definition[] | undefined;
      if (!Array.isArray(defs) || !defs.length) fail("the definitions must be a list of cohorts, or { \"cohorts\": [...] }.");
      const wrong = checkDefinitions(defs);
      if (wrong.length) fail(`the definitions have ${wrong.length} ${wrong.length === 1 ? "problem" : "problems"}:\n  ${wrong.join("\n  ")}`);
      let users;
      try { users = readUsers(readJson(file)); } catch (e) { fail((e as Error).message); }
      const result = assign(users.map((u) => buildProfile(u.id, u.answers, u.birth)), defs, args.includes("--leaning"));
      if (!args.includes("--text")) return print(result);
      console.log(`${result.users} users, ${result.placed} placed in ${result.cohorts.filter((c) => c.size).length} of ${result.cohorts.length} cohorts, ${result.unmatched.size} fit none, ${result.unassigned.size} unassigned.\n`);
      for (const c of result.cohorts) {
        console.log(`${c.name}  (${c.id})  ${c.size} ${c.size === 1 ? "user" : "users"}, ${(c.share * 100).toFixed(1)}%${c.leaning ? `, ${c.leaning} on a leaning` : ""}`);
        if (c.about) console.log(`  ${c.about}`);
        console.log(`  Rule: ${Object.entries(c.match).map(([lens, values]) => `${lens} is ${values.join(" or ")}`).join(", and ")}`);
      }
      if (result.unmatched.size) console.log(`\nFit no cohort: ${result.unmatched.looksLike.map((g) => `${g.reading} (${g.size})`).join(", ")}`);
      for (const w of result.warnings) console.log(`\nNote: ${w}`);
      return;
    }
    case "signals": {
      // a table of users and facts, plus a map of rules, become users with answers
      const mapFile = flag(args, "--map");
      const tableFile = args.find((a) => !a.startsWith("--") && a !== mapFile);
      if (!mapFile || !tableFile) fail("give a table of users and a map: eight-ball signals users.csv --map map.json. See the eight-ball skill, references/signals.md.");
      const map = readJson(mapFile);
      const rules = (Array.isArray(map) ? map : (map as { rules?: unknown })?.rules) as Rule[] | undefined;
      if (!Array.isArray(rules)) fail("the map must be a list of rules, or { \"rules\": [...] }.");
      const wrong = checkMap(rules);
      if (wrong.length) fail(`the map has ${wrong.length} ${wrong.length === 1 ? "problem" : "problems"}:\n  ${wrong.join("\n  ")}`);
      let rows: { id: string; facts: Facts }[];
      if (tableFile.endsWith(".csv")) {
        try { rows = readTable(fs.readFileSync(tableFile, "utf8")); } catch (e) { fail((e as Error).message); }
      } else {
        const raw = readJson(tableFile);
        if (!Array.isArray(raw)) fail("the table must be a CSV file, or a JSON list of { id, facts }.");
        rows = (raw as { id?: unknown; facts?: Facts }[]).map((r, i) => {
          if (!r?.id) fail(`user ${i + 1} has no id.`);
          const { id, facts, ...rest } = r as { id: unknown; facts?: Facts } & Facts;
          return { id: String(id), facts: facts ?? (rest as Facts) };
        });
      }
      const users = rows.map((r) => ({ id: r.id, answers: answersFrom(r.facts, rules) }));
      if (args.includes("--summary")) {
        // how much of the user base the map can speak about, before any cohorts are built
        const fired = new Map<string, number>();
        for (const u of users) for (const a of u.answers) fired.set(a.evidence!.split(" (")[0], (fired.get(a.evidence!.split(" (")[0]) ?? 0) + 1);
        const profiles = users.map((u) => buildProfile(u.id, u.answers));
        print({
          users: users.length,
          withAnyAnswer: users.filter((u) => u.answers.length).length,
          settled: { enneagram: profiles.filter((p) => p.enneagram.settled).length, spiral: profiles.filter((p) => p.spiral.settled).length, instinct: profiles.filter((p) => p.instinct.settled).length },
          rules: rules.map((r) => ({ name: r.name, question: r.answer.question, users: fired.get(r.name) ?? 0 })),
        });
        return;
      }
      print(users);
      return;
    }
    case "chart": {
      // birth details as a JSON file, or straight on the command line: chart 1990-05-15 14:30 America/New_York 40.71 -74.01
      let birth: unknown;
      const only = flag(args, "--only");
      if (only) args.splice(args.indexOf("--only"), 2);
      const KEYS: Record<string, string> = { western: "western", vedic: "vedic", chinese: "chinese", numerology: "numerology", human_design: "humanDesign", gene_keys: "geneKeys" };
      if (only && !(only in KEYS)) fail(`--only takes one of: ${Object.keys(KEYS).join(", ")}.`);
      if (args[0] && /^\d{4}-\d{2}-\d{2}$/.test(args[0])) birth = { date: args[0], time: args[1], timezone: args[2], lat: args[3] === undefined ? undefined : Number(args[3]), lng: args[4] === undefined ? undefined : Number(args[4]) };
      else birth = readJson(args[0]);
      const parsed = BirthShape.safeParse(birth);
      if (!parsed.success) fail(`birth details: ${parsed.error.issues[0].path.join(".") || "input"} ${parsed.error.issues[0].message.toLowerCase()}.`);
      try {
        const all = chart(parsed.data);
        print(only ? { basis: all.basis, notes: all.notes, [KEYS[only]]: all[KEYS[only] as keyof typeof all] } : all);
      } catch (e) { fail((e as Error).message); }
      return;
    }
    case "meanings": {
      const which = args[0] === "human_design" ? "humanDesign" : args[0];
      if (!which || !(which in MEANINGS)) fail("name a framework: western, vedic, numerology, chinese or human_design.");
      print(MEANINGS[which as keyof typeof MEANINGS]);
      return;
    }
    default:
      fail(`no command called ${command}. Run eight-ball help.`);
  }
}

main().catch((e) => fail(e instanceof Error ? e.message : String(e)));
