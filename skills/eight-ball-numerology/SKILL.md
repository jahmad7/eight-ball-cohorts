---
name: eight-ball-numerology
description: Work out numerology numbers from a birth date and birth name: life path, expression, soul urge and personality. Use when asked for numerology, a life path number, or to cohort users by life_path. Needs the eight-ball skill installed beside it.
---

# Numerology

Numbers reduced from the birth date and the letters of the name given at birth (Pythagorean system, master numbers 11, 22 and 33 kept).

```
node ../eight-ball/scripts/eight-ball.mjs chart 1990-05-15 --only numerology
```

| You have | You get |
| --- | --- |
| Date | Life path, birthday number |
| Date and the full name given at birth | Also expression, soul urge and personality numbers |

To include a name, put the birth details in a JSON file: `{ "date": "1990-05-15", "name": "Full Birth Name" }` and run `chart file.json --only numerology`. Use the name given at birth, not a username or a married name. If you only have a display name, leave it out.

## Cohorts

Add `"birth": { "date": "1990-05-15" }` to each user, then `--by life_path` (12 cohorts).

What each number means: `node ../eight-ball/scripts/eight-ball.mjs meanings numerology`.

## Rules for birth details

- Only use birth details the user gave for this purpose. A date of birth collected for identity or age checks was not.
- Never guess a birth time, place or name. Leave out what you do not have; the result says what it could not work out.
- This is calculated, not judged. There are no questions to answer and no confidence to set.

## Caveats to report

This framework has no scientific support as a description of personality. Present its cohorts as a theme users may enjoy or identify with, not as a fact about them. Do not use it to decide anything that matters to someone's life.
