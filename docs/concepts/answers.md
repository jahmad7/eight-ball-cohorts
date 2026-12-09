# Answers

An answer says: this user's data supports this option, this strongly, for this reason.

```json
{ "question": "AE_Q3",
  "ranked": ["opt_b", "opt_a"],
  "confidence": 0.5,
  "evidence": "Checks the price 11 times a day but has traded once" }
```

| Field | Meaning |
| --- | --- |
| `question` | The question id |
| `ranked` | For Enneagram, instinct and Spiral questions: the options the data supports, most like the user first. One, two or three. |
| `chosen` | For Resonance questions: the one option that fits |
| `confidence` | 0 to 1. Scales how much the answer counts. Leave out for 1. |
| `evidence` | A short note on why. Kept with the answer; not scored. |

## Scoring

Each option is evidence for one trait. First place counts three times, second twice, third once, each multiplied by the confidence. Scores add up per trait across all answered questions.

## Settled

A result is **settled** when enough questions are answered and the top trait leads the second by at least 20% of its own score.

| Framework | Questions needed |
| --- | --- |
| Enneagram type | 4 |
| Spiral Dynamics level | 3 |
| Instinct | 1 |
| Resonance | 7 |

A user who is not settled on a lens is not placed in a cohort on that lens.

## Rules for answering

- **Skip when unsure.** An unanswered question costs nothing. A guessed one puts a user in the wrong cohort.
- **Rank only what the data supports.** One option is a fine answer.
- **Use behaviour, not identity.** Age, gender, location and income are not evidence of temperament.
- **Keep confidence honest.** A single pattern is 0.3 to 0.5. Save 0.7 and above for a strong, repeated, unprompted pattern or the user's own words.

The full guide ships in the top-level skill as `references/guide.md`.
