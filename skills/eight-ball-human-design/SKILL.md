---
name: eight-ball-human-design
description: Work out a Human Design chart from birth details: type, strategy, authority, profile, defined centres, channels and gates. Use when asked for Human Design, a bodygraph, whether someone is a Generator, Projector, Manifestor or Reflector, or to cohort users by hd_type, hd_authority or hd_profile. Needs the eight-ball skill installed beside it.
---

# Human Design

A chart built from where the Sun, Moon and planets were at birth and about 88 days before it, mapped onto 64 gates and nine centres.

```
node ../eight-ball/scripts/eight-ball.mjs chart 1990-05-15 14:30 America/New_York --only human_design
```

Needs the date, time and time zone. Without a time the chart is worked out for noon and the type, authority and profile can all be wrong; the result carries a note saying so. Do not cohort users on a chart made without a birth time.

It gives the type (Generator, Manifesting Generator, Projector, Manifestor, Reflector), strategy, authority, profile, defined centres, channels and every gate activation.

## Cohorts

Add `"birth": { "date": "...", "time": "...", "timezone": "..." }` to each user, then:

```
node ../eight-ball/scripts/eight-ball.mjs cohorts users.json --by hd_type --text
```

Lenses: `hd_type` (5 cohorts), `hd_authority` (7), `hd_profile` (12). `hd_type` is the one large enough to act on. About two thirds of people are Generators or Manifesting Generators, so expect uneven cohorts.

What each type, authority and gate means: `node ../eight-ball/scripts/eight-ball.mjs meanings human_design`.

## Rules for birth details

- Only use birth details the user gave for this purpose. A date of birth collected for identity or age checks was not.
- Never guess a birth time, place or name. Leave out what you do not have; the result says what it could not work out.
- This is calculated, not judged. There are no questions to answer and no confidence to set.

## Caveats to report

This framework has no scientific support as a description of personality. Present its cohorts as a theme users may enjoy or identify with, not as a fact about them. Do not use it to decide anything that matters to someone's life.
