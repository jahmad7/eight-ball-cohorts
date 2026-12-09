---
name: eight-ball-spiral-dynamics
description: Work out the values a user lives by (Spiral Dynamics levels) from their behaviour, and cohort users by what they value. Use when asked what users value or care about, for values-based segments from product or event data, or for the values cohort lens. The best first lens for analytics event data. Needs the eight-ball skill installed beside it.
---

# Spiral Dynamics

Eight value levels, each a way of deciding what matters: belonging, power, order, achievement, community, systems, wholeness. This is the lens for *what a person thinks is worth doing*.

The program lives in the `eight-ball` skill, installed beside this one:

```
node ../eight-ball/scripts/eight-ball.mjs <command>
```

Read `../eight-ball/references/guide.md` before answering anything. It holds the rules for evidence and the answer format.

## What it gives

| Result | Meaning | Cohort lens |
| --- | --- | --- |
| Dominant level | The values they mostly act from, such as `blue` or `orange` | `values` |
| Secondary level | The next strongest | none |
| Emerging level | The level above the dominant one, if it is showing | none |

The levels: `purple` belonging and tradition, `red` power and impulse, `blue` order and duty, `orange` achievement and results, `green` community and care, `yellow` systems and independence, `turquoise` wholeness. `references/levels.md` describes each.

## How to use it

1. Read `references/questions.md`: ten questions, each option evidence for one level.
2. For each user, answer only the questions their data speaks to. Rank the options the evidence supports; leave the rest out.
3. Score:

```
node ../eight-ball/scripts/eight-ball.mjs score users.json
node ../eight-ball/scripts/eight-ball.mjs cohorts users.json --by values --text
```

## When a level is settled

At least **three** questions answered, with the top level leading the second by at least 20% of its score.

## What evidence works

Values show in choices, so product data serves this framework better than any other here:

- Keeping a commitment through a bad stretch points to `blue`.
- Optimising, comparing, chasing a streak or a rank points to `orange`.
- Acting on impulse, the moment something happens, points to `red`.
- Sharing, referring, sending to others points to `green` or `purple`.
- Reading deeply and going one's own way points to `yellow`.

Treat each as a hypothesis for the product in front of you, not a rule. For many users, write these as a signal map: see `../eight-ball/references/signals.md`.

## Caveats to report

Spiral Dynamics is a descriptive model, not a validated measurement. The levels are not a ranking of people; do not present a "higher" level as better.
