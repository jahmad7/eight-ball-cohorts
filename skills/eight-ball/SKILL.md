---
name: eight-ball
description: Group a business's users into personality cohorts from behaviour it already records. Start here for any request to segment, cohort or profile users or customers by personality, motivation, values or "type", or to turn product analytics (PostHog, Amplitude, Mixpanel), orders, messages or reviews into cohorts. Explains the eight framework skills and when to use each, and holds the program they all run.
---

# Eight Ball Cohorts

What if user behaviour could tell you who you are talking to? Eight Ball Cohorts turns what a business already knows about its users into personality profiles, then groups those users into cohorts it can reach differently.

Everything runs on this machine through one program. Nothing is sent anywhere and nothing is stored.

```
node scripts/eight-ball.mjs <command>
```

Paths here are relative to this skill's folder. Needs Node 20 or newer. `node scripts/eight-ball.mjs help` lists every command.

## The eight skills

Each framework is its own skill, installed beside this one. Load the one you need; this skill is the map.

| Skill | Works from | Gives | Cohort lenses |
| --- | --- | --- | --- |
| `eight-ball-enneagram` | Behaviour: 9 questions, plus 2 on instincts | Core type, wing, stance, centre, instinct | `motivation`, `stance`, `center`, `focus` |
| `eight-ball-spiral-dynamics` | Behaviour: 10 questions | Dominant, secondary and emerging value level | `values` |
| `eight-ball-western-astrology` | Birth date; time and place for more | Sun, Moon and rising signs, planets, houses | `sun_sign`, `sun_element`, `moon_sign`, `rising_sign` |
| `eight-ball-vedic-astrology` | Birth date, time, time zone | Moon nakshatra, current period | `nakshatra` |
| `eight-ball-chinese-astrology` | Birth date | Animal and element | `chinese_animal`, `chinese_element` |
| `eight-ball-numerology` | Birth date; birth name for more | Life path and name numbers | `life_path` |
| `eight-ball-human-design` | Birth date, time, time zone | Type, authority, profile, gates | `hd_type`, `hd_authority`, `hd_profile` |
| `eight-ball-gene-keys` | Birth date, time, time zone | Activation sequence | none |

**Which to use.** The business has behaviour and no birth details, which is the usual case: use `eight-ball-enneagram` and `eight-ball-spiral-dynamics`. Users gave birth details for this purpose (an astrology app, a wellness product): the other six apply, and need no judgement, only calculation.

Event data settles Spiral Dynamics far more often than Enneagram. Buying and usage patterns say more about what someone values than about their temperament. Start with the `values` lens when the data is events.

## The flow

1. **Ask what data there is and how many users.** That picks the route.
2. **Read `references/guide.md`.** It says what counts as evidence, when to skip a question, and the answer format. Do not answer questions without it.
3. **Turn data into answers**, by one of two routes below.
4. **Build cohorts.** Either group by a lens as it is, or design cohorts of your own: any number, with the business's own names. See "Designing your own cohorts".
5. **Report** with the caveats at the end of this page.

Use ids that are not names or emails. Do not put names, emails or raw messages into files you create.

### Route A: read each user (up to a few hundred, rich data)

For messages, reviews, support tickets, order histories. Load the framework skill, read its `references/questions.md`, and for each user answer only the questions their data speaks to. Save all users to one JSON file:

```json
[ { "id": "u_1041",
    "answers": [ { "question": "AS_Q5", "ranked": ["opt_a"], "confidence": 0.6, "evidence": "Never missed a payment in two years" } ] } ]
```

```
node scripts/eight-ball.mjs cohorts users.json --by values --text
```

### Route B: a signal map (thousands of users, event data)

Reading users one at a time is too slow and too costly at scale. Write rules once ("this pattern in the data supports this answer, at this confidence") and apply them to everyone in one pass. Read `references/signals.md` before writing one.

```
node scripts/eight-ball.mjs signals users.csv --map map.json --summary
node scripts/eight-ball.mjs signals users.csv --map map.json > answered.json
node scripts/eight-ball.mjs cohorts answered.json --by values --text
```

`examples/bitcoin-app/` is a worked map and table for a Bitcoin buying app.

## Cohorts

A cohort is one or more lenses joined with `+`, such as `values:blue` or `motivation:type6+values:blue`. Combine up to three lenses with commas in `--by`; each one added makes cohorts smaller. A user whose result is not settled on every lens asked for is left **unassigned**. That is correct, not a failure.

```
node scripts/eight-ball.mjs describe values:orange
```

`references/playbook.md` lists every behavioural cohort with what it wants, how to reach it and what to avoid.

## Designing your own cohorts

The lenses measure. They do not decide what the business's cohorts are. When someone asks for a set number of cohorts, for cohorts in their own language, or does not know how many they have and wants to find out, design them:

```
node scripts/eight-ball.mjs explore answered.json
node scripts/eight-ball.mjs assign answered.json --def cohorts.json --text
```

`explore` shows how each lens splits the users and which combinations really occur. From that you propose cohorts, each a name, a description and a rule over the lenses, and `assign` places users into them and shows what the design misses: empty cohorts, oversized ones, users who fit none.

Read `references/designing-cohorts.md` before doing this. It covers how to decide the number, how to write the rules, and what to say when someone wants more cohorts than their data supports.

## References

- `references/designing-cohorts.md`: working out how many cohorts there are and defining them.

- `references/guide.md`: how to answer from data. Read first.
- `references/signals.md`: writing and checking a signal map.
- `references/playbook.md`: every cohort and how to reach it.
- `references/resonance.md`: fourteen questions giving seven "how are they doing now" scores, and the `need` lens (the dimension where a person is lowest). Needs evidence about a person's present state, which event data rarely holds.

## What to tell the person you are working for

Say these plainly when you report. Do not leave them out to make the result look stronger.

- How many users were placed and how many were left unassigned.
- A signal map is a set of hypotheses about what behaviour means. Recommend checking it: ask a sample of users the real questions and compare.
- The "how to reach them" advice is a starting point to test, not a finding.
- These frameworks describe tendencies. They are not validated measurements, and the birth-chart ones have no scientific support.
- Cohorts are for how to communicate. They must not decide anything that matters to someone's life: credit, limits, pricing, eligibility, employment.
- Only use birth details a user gave for this purpose. A date of birth collected for identity or age checks was not.
