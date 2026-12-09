# Cohorts

A cohort is a group of users who share a result on one or more lenses.

This page covers grouping by a lens as it is. To have your own cohorts, with your own names and as many as you need, see [Designing cohorts](/concepts/designing-cohorts).

## Lenses

| Lens | From | Cohorts |
| --- | --- | --- |
| `motivation` | Enneagram type | 9 |
| `stance` | Enneagram: assertive, compliant, withdrawn | 3 |
| `center` | Enneagram: gut, heart, head | 3 |
| `focus` | Instinct: security, intensity, belonging | 3 |
| `values` | Spiral Dynamics level | 8 |
| `need` | Resonance: the dimension where they are lowest | 7 |
| `sun_sign`, `sun_element`, `moon_sign`, `rising_sign` | Western astrology | 12, 4, 12, 12 |
| `nakshatra` | Vedic astrology | 27 |
| `chinese_animal`, `chinese_element` | Chinese astrology | 12, 5 |
| `life_path` | Numerology | 12 |
| `hd_type`, `hd_authority`, `hd_profile` | Human Design | 5, 7, 12 |

## Combining

```sh
node scripts/eight-ball.mjs cohorts users.json --by values,focus
```

Up to three lenses. A cohort is then written `values:blue+focus:sp`. Each lens added makes cohorts smaller, and a user must be settled on all of them to be placed. With thin data, use one.

`--min-size 50` folds cohorts smaller than 50 into unassigned.

## The report

Each cohort comes with its size, its share of all users, the average confidence of its members, the member ids, and for behavioural lenses what the cohort wants, how to reach it and what to avoid.

```sh
node scripts/eight-ball.mjs describe motivation:type6
```

The reach and avoid advice was written from the trait descriptions. It has not been tested on campaigns. Treat it as a first draft for an experiment.

## Unassigned

Users not settled on every lens asked for. The report lists them and says why. A large unassigned group means the data is thin for that lens, not that something broke.
