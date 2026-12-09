---
name: eight-ball-enneagram
description: Work out a user's Enneagram type, wing, stance, centre and instinct from their behaviour, and cohort users by core motivation. Use when asked what drives or motivates users, for Enneagram types or "personality types" from user data, or for the motivation, stance, center or focus cohort lenses. Needs the eight-ball skill installed beside it.
---

# Enneagram

Nine types, each a core motivation: what a person is after and what they are avoiding. This is the lens for *why* someone does what they do.

The program lives in the `eight-ball` skill, installed beside this one:

```
node ../eight-ball/scripts/eight-ball.mjs <command>
```

Read `../eight-ball/references/guide.md` before answering anything. It holds the rules for evidence and the answer format.

## What it gives

| Result | Meaning | Cohort lens |
| --- | --- | --- |
| Core type | One of nine motivations, `type1` to `type9` | `motivation` |
| Wing | The neighbouring type that colours it, such as `6w5` | none |
| Stance | How they go after what they want: assertive, compliant, withdrawn | `stance` |
| Centre | Where they decide from: gut, heart, head | `center` |
| Instinct | What they put first: security (`sp`), intensity (`sx`), belonging (`so`) | `focus` |

## How to use it

1. Read `references/questions.md`: nine type questions and two instinct questions. Each option is evidence for one type. `references/types.md` describes each type.
2. For each user, answer only the questions their data speaks to. Rank the options the evidence supports; leave the rest out.
3. Score:

```
node ../eight-ball/scripts/eight-ball.mjs score users.json
node ../eight-ball/scripts/eight-ball.mjs cohorts users.json --by motivation --text
```

## When a type is settled

A type is settled when at least **four** type questions are answered and the top type leads the second by at least 20% of its score. Each type is offered in only three of the nine questions, so a user needs evidence on several questions, pointing the same way.

The instinct is settled with one of its two questions answered and the same lead.

## What evidence works

- **Good:** what people write (reviews, support messages, survey replies), how they respond when something goes wrong, what they do when a choice is taken from them, what they do first in a new situation.
- **Weak:** counts of ordinary product use. Two types often behave the same way in an app for different reasons. If two options would look identical in your data, that question cannot be answered from it. Skip it.

With event data alone, expect few users to settle. That is the honest result. Do not raise confidence to force more. Use `eight-ball-spiral-dynamics` alongside; it settles more often on events.

## Caveats to report

The Enneagram is a descriptive model, not a validated measurement. A type inferred from behaviour is a hypothesis about a person, weaker than one they chose themselves.
