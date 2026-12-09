---
name: eight-ball-western-astrology
description: Work out a western astrology chart from birth details: Sun, Moon and rising signs, planets, houses and aspects. Use when asked for a birth chart, star sign, zodiac sign or horoscope placements, or to cohort users by sun_sign, sun_element, moon_sign or rising_sign. Needs the eight-ball skill installed beside it.
---

# Western astrology

Where the Sun, Moon and planets were at birth, in the tropical zodiac.

```
node ../eight-ball/scripts/eight-ball.mjs chart 1990-05-15 14:30 America/New_York 40.71 -74.01 --only western
```

The arguments are date, time, time zone, latitude, longitude. Only the date is required.

| You have | You get |
| --- | --- |
| Date only | Sun sign and element, planets by sign. The Moon's sign is given for noon and may be wrong by one sign. |
| Date, time, time zone | The Moon's sign exactly |
| Date, time, time zone, place | Rising sign, midheaven, houses (Placidus) |

Chiron is not calculated.

## Cohorts

Add `"birth": { "date": "1990-05-15", "time": "14:30", "timezone": "America/New_York", "lat": 40.71, "lng": -74.01 }` to each user in the users file, then:

```
node ../eight-ball/scripts/eight-ball.mjs cohorts users.json --by sun_sign --text
```

Lenses: `sun_sign` (12 cohorts), `sun_element` (4: fire, earth, air, water), `moon_sign`, `rising_sign`. `sun_element` gives cohorts large enough to act on.

What each placement means: `node ../eight-ball/scripts/eight-ball.mjs meanings western`.

## Rules for birth details

- Only use birth details the user gave for this purpose. A date of birth collected for identity or age checks was not.
- Never guess a birth time, place or name. Leave out what you do not have; the result says what it could not work out.
- This is calculated, not judged. There are no questions to answer and no confidence to set.

## Caveats to report

This framework has no scientific support as a description of personality. Present its cohorts as a theme users may enjoy or identify with, not as a fact about them. Do not use it to decide anything that matters to someone's life.
