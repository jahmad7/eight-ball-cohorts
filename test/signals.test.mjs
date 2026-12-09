// Checks signal maps, and that the skill's single-file copy works on the example it ships with.

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { answersFrom, buildProfile, checkMap, readTable } from "../dist/index.js";

const rule = (over = {}) => ({ name: "Steady", when: [{ fact: "months", is: ">=", value: 6 }], answer: { question: "AS_Q5", ranked: ["opt_a"] }, confidence: 0.4, ...over });

test("a rule gives its answer only when every condition holds, and an unmeasured fact supports nothing", () => {
  const rules = [rule({ when: [{ fact: "months", is: ">=", value: 6 }, { fact: "pauses", is: "=", value: 0 }] })];
  assert.equal(answersFrom({ months: 8, pauses: 0 }, rules).length, 1);
  assert.equal(answersFrom({ months: 8, pauses: 2 }, rules).length, 0);
  assert.equal(answersFrom({ months: 8 }, rules).length, 0);
  assert.equal(answersFrom({ months: 8, pauses: null }, rules).length, 0);
  const [a] = answersFrom({ months: 8, pauses: 0 }, rules);
  assert.equal(a.confidence, 0.4);
  assert.match(a.evidence, /Steady \(months = 8, pauses = 0\)/);
});

test("when two rules speak to one question, the more confident one is used", () => {
  const rules = [rule({ name: "weak", confidence: 0.2 }), rule({ name: "strong", confidence: 0.6, answer: { question: "AS_Q5", ranked: ["opt_b"] } })];
  const answers = answersFrom({ months: 9 }, rules);
  assert.equal(answers.length, 1);
  assert.deepEqual(answers[0].ranked, ["opt_b"]);
});

test("a map with mistakes is refused with each mistake named", () => {
  const problems = checkMap([
    rule({ answer: { question: "NOPE", ranked: ["opt_a"] } }),
    rule({ answer: { question: "AS_Q5", ranked: ["opt_z"] } }),
    rule({ confidence: 1.5 }),
    rule({ when: [] }),
    rule({ answer: { question: "DIM_BODY_01", ranked: ["opt_a"] } }),
  ]);
  assert.equal(problems.length, 5);
  assert.deepEqual(checkMap([rule(), rule({ answer: { question: "DIM_BODY_01", chosen: "opt_b" } })]), []);
});

test("a CSV table is read with numbers, true and false, quoted commas and empty cells", () => {
  const rows = readTable('id,months,active,plan,note\nu1,12,true,"gold, annual",\nu2,,false,basic,x\n');
  assert.deepEqual(rows[0], { id: "u1", facts: { months: 12, active: true, plan: "gold, annual", note: null } });
  assert.equal(rows[1].facts.months, null);
  assert.throws(() => readTable("id,months\n"), /at least one user/);
});

test("answers from a map score like any others", () => {
  const rules = ["AS_Q1", "AS_Q4", "AS_Q5", "AS_Q9"].map((question) => rule({ answer: { question, ranked: [question === "AS_Q1" ? "opt_b" : question === "AS_Q4" ? "opt_c" : "opt_a"] } }));
  const p = buildProfile("u", answersFrom({ months: 12 }, rules));
  assert.equal(p.spiral.dominant, "blue");
  assert.equal(p.spiral.settled, true);
});

test("the skill's single-file copy runs its own example from a folder with nothing installed", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "eight-ball-skill-"));
  try {
    fs.cpSync("skills/eight-ball", dir, { recursive: true });
    const run = (...args) => execFileSync("node", ["scripts/eight-ball.mjs", ...args], { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    assert.ok(fs.existsSync(path.join(dir, "SKILL.md")));
    assert.match(fs.readFileSync(path.join(dir, "SKILL.md"), "utf8"), /^---\nname: eight-ball\ndescription: /);
    const summary = JSON.parse(run("signals", "examples/bitcoin-app/users.csv", "--map", "examples/bitcoin-app/map.json", "--summary"));
    assert.equal(summary.users, 20);
    assert.ok(summary.settled.spiral > summary.settled.enneagram, "events settle values more often than temperament");
    fs.writeFileSync(path.join(dir, "answered.json"), run("signals", "examples/bitcoin-app/users.csv", "--map", "examples/bitcoin-app/map.json"));
    const report = JSON.parse(run("cohorts", "answered.json", "--by", "values"));
    assert.equal(report.users, 20);
    assert.ok(report.assigned >= 8);
    assert.ok(report.unassigned.members.includes("b_019"), "a user with no facts is left unassigned");
    assert.equal(JSON.parse(run("chart", "1981-07-19", "01:39", "America/Vancouver", "49.19", "-122.85")).humanDesign.type, "Generator");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("explore shows what the profiles contain, and assign places users into designed cohorts", async () => {
  const { assign, checkDefinitions, explore } = await import("../dist/index.js");
  const rules = JSON.parse(fs.readFileSync("examples/bitcoin-app/map.json", "utf8")).rules;
  const profiles = readTable(fs.readFileSync("examples/bitcoin-app/users.csv", "utf8")).map((u) => buildProfile(u.id, answersFrom(u.facts, rules)));
  const seen = explore(profiles);
  assert.equal(seen.users, 20);
  const values = seen.lenses.find((l) => l.lens === "values");
  assert.equal(values.settled, 11);
  assert.ok(values.leaning > 0, "users with some evidence but no settled result are shown as leaning");
  assert.equal(values.settled + values.leaning + values.none, 20);

  const defs = JSON.parse(fs.readFileSync("examples/bitcoin-app/cohorts.json", "utf8")).cohorts;
  assert.deepEqual(checkDefinitions(defs), []);
  const strict = assign(profiles, defs, false), loose = assign(profiles, defs, true);
  assert.ok(loose.placed > strict.placed, "counting leanings places more users");
  for (const r of [strict, loose]) assert.equal(r.placed + r.unmatched.size + r.unassigned.size, 20);
  assert.ok(loose.unassigned.members.includes("b_019"), "a user with no evidence is never placed");
  // the first matching definition wins, so the specific cohort above the general one takes its users
  const watchers = loose.cohorts.find((c) => c.id === "watchers"), stackers = loose.cohorts.find((c) => c.id === "stackers");
  assert.ok(!watchers.members.some((m) => stackers.members.includes(m)));

  assert.equal(checkDefinitions([{ id: "a", name: "A", match: { nope: ["x"] } }, { id: "a", name: "B", match: { values: ["mauve"] } }, { id: "c", name: "C", match: {} }]).length, 4);
  const empty = assign(profiles, [{ id: "t", name: "Turquoise", match: { values: ["turquoise"] } }], true);
  assert.ok(empty.warnings.some((w) => /empty/.test(w)));
  assert.ok(empty.unmatched.looksLike.length > 0, "users the definitions miss are described");
});
