---
name: eight-ball-chinese-astrology
description: Work out a Chinese zodiac animal and element from a birth date. Use when asked for a Chinese zodiac sign or year animal, or to cohort users by chinese_animal or chinese_element. Needs the eight-ball skill installed beside it.
---

# Chinese astrology

The animal and element of the birth year, counted from Chinese New Year and not 1 January. Covers 1900 to 2050.

```
node ../eight-ball/scripts/eight-ball.mjs chart 1990-01-20 --only chinese
```

Needs only the date. Someone born in January or early February usually belongs to the year before, which is why the date and not just the year is needed.

## Cohorts

Add `"birth": { "date": "1990-01-20" }` to each user, then `--by chinese_animal` (12 cohorts) or `--by chinese_element` (5).

These cohorts follow birth year, so they are age bands under another name. Say so when you report them.

What each animal and element means: `node ../eight-ball/scripts/eight-ball.mjs meanings chinese`.

## Rules for birth details

- Only use birth details the user gave for this purpose. A date of birth collected for identity or age checks was not.
- Never guess a birth time, place or name. Leave out what you do not have; the result says what it could not work out.
- This is calculated, not judged. There are no questions to answer and no confidence to set.

## Caveats to report

This framework has no scientific support as a description of personality. Present its cohorts as a theme users may enjoy or identify with, not as a fact about them. Do not use it to decide anything that matters to someone's life.
