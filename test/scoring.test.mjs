// Checks that the scoring does what the source framework's does, and that thin or wrong input is handled honestly.
// Run with: npm test

import assert from "node:assert/strict";
import test from "node:test";
import { buildProfile, cohortOf, QUESTIONS, report, score } from "../dist/index.js";

const ofFramework = (f) => QUESTIONS.filter((q) => q.framework === f);

/** Answers from an agent that has clear evidence for one trait: wherever that trait is offered it is the one pick, and other questions are skipped. */
function leaning(framework, trait) {
  return ofFramework(framework).flatMap((q) => {
    const mine = q.options.find((o) => o.indicates === trait);
    return mine ? [{ question: q.id, ranked: [mine.id] }] : [];
  });
}

/** Answers from a person ranking every option of every question, always putting `trait` first and the others in an order that shifts from question to question. */
function fullRanking(framework, trait) {
  return ofFramework(framework).map((q, i) => {
    const mine = q.options.find((o) => o.indicates === trait);
    let rest = q.options.filter((o) => o !== mine).map((o) => o.id);
    if (i % 2) rest = rest.reverse();
    return { question: q.id, ranked: mine ? [mine.id, ...rest] : rest };
  });
}

test("clear evidence for one Enneagram type gives that type, settled", () => {
  for (let n = 1; n <= 9; n++) {
    // three strong answers where the type is offered, and one weak answer to a question where it is not,
    // which brings the count to the four that a settled result needs
    const elsewhere = ofFramework("enneagram").find((q) => !q.options.some((o) => o.indicates === `type${n}`));
    const p = buildProfile(`t${n}`, [...leaning("enneagram", `type${n}`), { question: elsewhere.id, ranked: [elsewhere.options[0].id], confidence: 0.3 }]);
    assert.equal(p.enneagram.type, n, `type ${n}`);
    assert.equal(p.enneagram.settled, true, `type ${n} should be settled`);
  }
});

test("a full set of rankings that always favours one type gives that type, settled", () => {
  for (let n = 1; n <= 9; n++) {
    const p = buildProfile(`f${n}`, fullRanking("enneagram", `type${n}`));
    assert.equal(p.enneagram.type, n, `type ${n}`);
    assert.equal(p.enneagram.settled, true, `type ${n} should be settled`);
  }
});

test("three answers are not enough to settle an Enneagram type, however clear", () => {
  const p = buildProfile("three", leaning("enneagram", "type4"));
  assert.equal(p.enneagram.type, 4);
  assert.equal(p.enneagram.answered, 3);
  assert.equal(p.enneagram.settled, false);
});

test("clear evidence for one Spiral level gives that level, settled", () => {
  for (const level of ["purple", "red", "blue", "orange", "green", "yellow", "turquoise"]) {
    const p = buildProfile(level, leaning("spiral", level));
    assert.equal(p.spiral.dominant, level);
    assert.equal(p.spiral.settled, true, `${level} should be settled`);
  }
});

test("a full set of rankings that always favours one Spiral level gives that level", () => {
  for (const level of ["purple", "red", "blue", "orange", "green", "yellow", "turquoise"]) {
    assert.equal(buildProfile(level, fullRanking("spiral", level)).spiral.dominant, level, level);
  }
});

test("instinct, centre and stance follow from the answers", () => {
  const p = buildProfile("u", [...fullRanking("enneagram", "type8"), ...leaning("instinct", "so")]);
  assert.equal(p.instinct.variant, "so");
  assert.equal(p.enneagram.center, "gut");
  assert.equal(p.enneagram.stance, "assertive");
  assert.equal(p.enneagram.tritype.length, 3);
});

test("ranking counts first place three times, second twice, third once", () => {
  const q = ofFramework("enneagram")[0];
  const [a, b, c] = q.options;
  const s = score([{ question: q.id, ranked: [a.id, b.id, c.id] }]);
  assert.equal(s.enneagram[a.indicates], 15);
  assert.equal(s.enneagram[b.indicates], 10);
  assert.equal(s.enneagram[c.indicates], 5);
});

test("an agent's confidence scales the weight of its answer", () => {
  const q = ofFramework("enneagram")[0];
  const s = score([{ question: q.id, ranked: [q.options[0].id], confidence: 0.4 }]);
  assert.equal(s.enneagram[q.options[0].indicates], 6);
});

test("a partial ranking is used as far as it goes", () => {
  const q = ofFramework("spiral")[0];
  const s = score([{ question: q.id, ranked: [q.options[1].id] }]);
  assert.equal(s.spiral[q.options[1].indicates], 15);
  assert.equal(s.answered.spiral, 1);
});

test("too little evidence leaves a user unsettled and unassigned", () => {
  const p = buildProfile("thin", fullRanking("enneagram", "type5").slice(0, 3));
  assert.equal(p.enneagram.settled, false);
  assert.equal(cohortOf(p, ["motivation"]), "unassigned");
  assert.equal(buildProfile("none", []).enneagram.type, null);
});

test("answers that cannot be used are reported, not guessed at", () => {
  const q = ofFramework("enneagram")[0];
  const s = score([
    { question: "NOPE", ranked: ["opt_a"] },
    { question: q.id, ranked: ["opt_z"] },
    { question: q.id, ranked: ["opt_a", "opt_a"] },
    { question: "DIM_BODY_01", chosen: "opt_q" },
  ]);
  assert.equal(s.issues.length, 4);
  assert.equal(s.answered.enneagram, 0);
});

test("resonance is the mean of what was answered, and names a lowest only when every dimension is covered", () => {
  const all = ofFramework("resonance").map((q) => ({ question: q.id, chosen: q.dimension === "energy" ? "opt_d" : "opt_a" }));
  const p = buildProfile("r", all);
  assert.equal(p.resonance.lowest, "energy");
  assert.equal(p.resonance.scores.energy, 30);
  assert.equal(buildProfile("r2", all.slice(0, 4)).resonance.lowest, null);
});

test("cohorts group users, count them, and say how to reach them", () => {
  const profiles = [
    buildProfile("a", fullRanking("enneagram", "type3")),
    buildProfile("b", fullRanking("enneagram", "type3")),
    buildProfile("c", fullRanking("enneagram", "type6")),
    buildProfile("d", []),
  ];
  const r = report(profiles, ["motivation"]);
  assert.equal(r.users, 4);
  assert.equal(r.assigned, 3);
  assert.equal(r.cohorts[0].cohort, "motivation:type3");
  assert.equal(r.cohorts[0].size, 2);
  assert.ok(r.cohorts[0].reach[0].reach.length > 10);
  assert.deepEqual(r.unassigned.members, ["d"]);
  // a minimum size folds small cohorts away
  assert.equal(report(profiles, ["motivation"], 2).cohorts.length, 1);
  // two lenses need both settled
  assert.equal(report(profiles, ["motivation", "values"]).assigned, 0);
});
