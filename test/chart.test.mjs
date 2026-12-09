// Checks the six birth-chart frameworks: against the source framework's own verified reference charts where it
// has them, and against results that can be worked out by hand elsewhere.

import assert from "node:assert/strict";
import test from "node:test";
import { buildProfile, chart, cohortOf, describe, report } from "../dist/index.js";

const gate = (list, planet) => { const g = list.find((x) => x.planet === planet); return `${g.gate}.${g.line}`; };

// The source framework's tests hold this chart as checked gate by gate against mybodygraph.com.
const VERIFIED = { date: "1981-07-19", time: "01:39", timezone: "America/Vancouver", lat: 49.1913466, lng: -122.8490125 };
// And this one as a known public chart.
const KNOWN = { date: "1975-08-06", time: "05:43", timezone: "America/Vancouver", lat: 49.2827, lng: -123.1207 };

test("Human Design matches the source framework's gate-by-gate verified chart", () => {
  const hd = chart(VERIFIED).humanDesign;
  assert.equal(hd.type, "Generator");
  assert.equal(hd.authority, "Sacral");
  assert.equal(hd.profile, "1/3");
  assert.deepEqual([...hd.definedCenters].sort(), ["Ajna", "Root", "Sacral", "Throat"]);
  assert.deepEqual(hd.channels.map((c) => `${c.gate1}-${c.gate2}`).sort(), ["11-56", "3-60"]);
  assert.equal(gate(hd.personalityGates, "Sun"), "56.1");
  assert.equal(gate(hd.personalityGates, "Earth"), "60.1");
  assert.equal(gate(hd.personalityGates, "Moon"), "49.4");
  assert.equal(gate(hd.designGates, "Sun"), "3.3");
  assert.equal(gate(hd.designGates, "Earth"), "50.3");
  assert.equal(gate(hd.designGates, "Neptune"), "11.3");
});

test("Human Design matches the source framework's second known chart, with thirteen activations for each moment", () => {
  const hd = chart(KNOWN).humanDesign;
  assert.equal(hd.type, "Manifesting Generator");
  assert.equal(hd.authority, "Emotional");
  assert.equal(hd.profile, "1/3");
  for (const c of ["Sacral", "Throat", "SolarPlexus"]) assert.ok(hd.definedCenters.includes(c), c);
  const channels = hd.channels.map((c) => `${c.gate1}-${c.gate2}`);
  assert.ok(channels.includes("20-34") && channels.includes("12-22"));
  assert.equal(hd.personalityGates.length, 13);
  assert.equal(hd.designGates.length, 13);
});

test("Gene Keys follow from the Human Design Sun and Earth gates", () => {
  const c = chart(VERIFIED);
  assert.equal(c.geneKeys.activationSequence.lifesWork.geneKey, 56);
  assert.equal(c.geneKeys.activationSequence.radiance.geneKey, 60);
  assert.equal(c.geneKeys.activationSequence.evolution.geneKey, 3);
  assert.equal(c.geneKeys.activationSequence.purpose.geneKey, 50);
  assert.ok(c.geneKeys.activationSequence.lifesWork.gift.length > 2);
});

test("Western astrology gives signs, twelve houses and a rising sign when the time and place are known", () => {
  const w = chart({ date: "1990-05-15", time: "14:30", timezone: "America/New_York", lat: 40.7128, lng: -74.006 }).western;
  assert.equal(w.sunSign, "Taurus");
  assert.equal(w.sunElement, "earth");
  assert.equal(w.houses.length, 12);
  assert.equal(w.risingSign, w.ascendant.sign);
  // the seventh cusp is opposite the first, and the tenth is the midheaven
  assert.ok(Math.abs(((w.houses[6].cuspLongitude - w.houses[0].cuspLongitude + 360) % 360) - 180) < 0.01);
  assert.equal(w.houses[9].sign, w.midheaven.sign);
  // cusps run in order round the zodiac
  let turned = 0;
  for (let i = 0; i < 12; i++) turned += (w.houses[(i + 1) % 12].cuspLongitude - w.houses[i].cuspLongitude + 360) % 360;
  assert.ok(Math.abs(turned - 360) < 0.01);
  assert.equal(w.planets.length, 11);
  assert.ok(w.planets.every((p) => p.house >= 1 && p.house <= 12));
});

test("Sun signs fall on the right side of their boundaries", () => {
  for (const [date, sign] of [["2000-03-25", "Aries"], ["2000-03-15", "Pisces"], ["1988-12-25", "Capricorn"], ["1995-08-10", "Leo"], ["2010-11-05", "Scorpio"]]) assert.equal(chart({ date }).western.sunSign, sign, date);
});

test("a birth date alone gives what it can and says what is uncertain", () => {
  const c = chart({ date: "1990-05-15" });
  assert.deepEqual(c.basis, { date: true, time: false, place: false, name: false });
  assert.equal(c.western.risingSign, null);
  assert.equal(c.western.houses, null);
  assert.equal(c.vedic.ascendant, null);
  assert.equal(c.numerology.expression, null);
  assert.ok(c.notes.some((n) => /Human Design/.test(n)));
  // a time without a time zone cannot be placed, and is not used
  assert.equal(chart({ date: "1990-05-15", time: "14:30" }).basis.time, false);
});

test("Chinese astrology changes year at Chinese New Year, not on 1 January", () => {
  assert.equal(chart({ date: "1990-05-15" }).chinese.animal, "Horse");
  assert.equal(chart({ date: "1990-05-15" }).chinese.element, "Metal");
  assert.equal(chart({ date: "1990-01-20" }).chinese.animal, "Snake");
  assert.equal(chart({ date: "2000-02-05" }).chinese.animal, "Dragon");
  assert.equal(chart({ date: "2000-02-04" }).chinese.animal, "Rabbit");
});

test("numerology reduces the month, day and year separately and keeps master numbers", () => {
  assert.equal(chart({ date: "1990-05-15" }).numerology.lifePath, 3);
  // 29 November 1975: 11 + 11 + 22 = 44, reduced to 8
  assert.equal(chart({ date: "1975-11-29" }).numerology.lifePath, 8);
  // 29 February 1980: 2 + 11 + 9 = 22, a master number, kept
  assert.equal(chart({ date: "1980-02-29" }).numerology.lifePath, 22);
  const n = chart({ date: "1990-05-15", name: "John Smith" }).numerology;
  assert.deepEqual([n.expression, n.soulUrge, n.personality], [8, 6, 11]);
});

test("Vedic astrology places the Moon in a nakshatra and names the current period", () => {
  const v = chart(VERIFIED, new Date("2026-12-09")).vedic;
  assert.equal(v.planets.length, 11);
  assert.ok(v.moonNakshatra.length > 3);
  assert.ok(v.ascendant.sign);
  assert.ok(v.currentDasha.startDate < "2026-12-09" && v.currentDasha.endDate > "2026-12-09");
  // the sidereal Sun sits about 24 degrees behind the tropical one, so in the sign before for most of the month
  assert.equal(v.planets.find((p) => p.name === "Sun").signWesternName, "Cancer");
});

test("birth details that are wrong are refused with a plain reason", () => {
  assert.throws(() => chart({ date: "1990-13-45" }), /not a real date/);
  assert.throws(() => chart({ date: "15/05/1990" }), /must look like/);
  assert.throws(() => chart({ date: "1990-05-15", time: "25:00", timezone: "UTC" }), /24-hour/);
  assert.throws(() => chart({ date: "1990-05-15", time: "10:00", timezone: "Mars/Olympus" }), /not a time zone/);
  // a profile reports the problem and still scores the answers
  const p = buildProfile("u", [], { date: "nope" });
  assert.equal(p.chart, null);
  assert.equal(p.issues.length, 1);
});

test("cohorts can be cut by chart results, and only where the birth details support them", () => {
  const full = buildProfile("full", [], KNOWN);
  const dateOnly = buildProfile("date", [], { date: "1975-08-06" });
  const none = buildProfile("none", []);
  assert.equal(cohortOf(full, ["hd_type"]), "hd_type:manifesting-generator");
  assert.equal(cohortOf(full, ["sun_sign", "chinese_animal"]), "sun_sign:leo+chinese_animal:rabbit");
  // without a birth time, Human Design is not relied on, but the Sun sign is
  assert.equal(cohortOf(dateOnly, ["hd_type"]), "unassigned");
  assert.equal(cohortOf(dateOnly, ["sun_sign"]), "sun_sign:leo");
  assert.equal(cohortOf(dateOnly, ["rising_sign"]), "unassigned");
  assert.equal(cohortOf(none, ["sun_sign"]), "unassigned");

  const r = report([full, dateOnly, none], ["sun_sign"]);
  assert.equal(r.cohorts[0].cohort, "sun_sign:leo");
  assert.equal(r.cohorts[0].size, 2);
  assert.equal(r.cohorts[0].label, "Leo");
  assert.ok(r.cohorts[0].meaning[0].says.purposeExpression.length > 10);
  assert.equal(r.cohorts[0].reach.length, 0, "no playbook has been written for chart cohorts");

  for (const name of ["hd_type:projector", "hd_authority:mental-none", "life_path:22", "nakshatra:purva-phalguni", "chinese_element:metal", "hd_profile:1-3"]) assert.ok(describe(name)[0].known, name);
  assert.equal(describe("hd_type:wizard")[0].known, false);
});
