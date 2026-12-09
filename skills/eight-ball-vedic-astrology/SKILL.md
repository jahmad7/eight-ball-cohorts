---
name: eight-ball-vedic-astrology
description: Work out a Vedic (Jyotish) chart from birth details: sidereal placements, the Moon's nakshatra and the current Vimshottari dasha period. Use when asked for Vedic astrology, Jyotish, a nakshatra, a dasha, or to cohort users by nakshatra. Needs the eight-ball skill installed beside it.
---

# Vedic astrology

The sidereal zodiac (Lahiri ayanamsa), the Moon's nakshatra, and the planetary period the person is in now.

```
node ../eight-ball/scripts/eight-ball.mjs chart 1990-05-15 14:30 America/New_York 40.71 -74.01 --only vedic
```

Needs the date, time and time zone: the Moon moves through a nakshatra in about a day, so a date alone can be wrong. A place adds the rising sign.

## Cohorts

Add `"birth": { ... }` to each user, then `--by nakshatra`. There are 27 nakshatras, so cohorts are small; use this with a large user base or not at all.

What each nakshatra and period means: `node ../eight-ball/scripts/eight-ball.mjs meanings vedic`.

## Rules for birth details

- Only use birth details the user gave for this purpose. A date of birth collected for identity or age checks was not.
- Never guess a birth time, place or name. Leave out what you do not have; the result says what it could not work out.
- This is calculated, not judged. There are no questions to answer and no confidence to set.

## Caveats to report

This framework has no scientific support as a description of personality. Present its cohorts as a theme users may enjoy or identify with, not as a fact about them. Do not use it to decide anything that matters to someone's life.
