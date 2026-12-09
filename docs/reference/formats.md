# File formats

## Users

A JSON list. Each user has an `id` and `answers`, `birth`, or both.

```json
[
  { "id": "u_1041",
    "answers": [
      { "question": "AS_Q5", "ranked": ["opt_a"], "confidence": 0.45, "evidence": "Recurring buy, 18 months, no pause" },
      { "question": "DIM_BODY_01", "chosen": "opt_b" }
    ],
    "birth": { "date": "1990-05-15", "time": "14:30", "timezone": "America/New_York", "lat": 40.71, "lng": -74.01, "name": "Full Birth Name" } }
]
```

In `birth`, only `date` is required. `timezone` is an IANA name such as `Europe/London`.

## Facts table

CSV with a header row. The first column is the id; every other column is a fact. Values are numbers, `true` or `false`, or short labels. An empty cell means not measured.

```
id,recurring_buy_months,recurring_buy_pauses,plan
u_1041,14,0,annual
u_2210,0,,monthly
```

A JSON list of `{ "id": ..., "facts": { ... } }` works too.

## Signal map

```json
{ "rules": [
  { "name": "Why this behaviour supports this answer",
    "when": [ { "fact": "recurring_buy_months", "is": ">=", "value": 6 } ],
    "answer": { "question": "AS_Q5", "ranked": ["opt_a"] },
    "confidence": 0.45 }
] }
```

| Field | Rules |
| --- | --- |
| `name` | Becomes the evidence on each answer |
| `when` | One or more conditions; all must hold. `is`: `>`, `>=`, `<`, `<=`, `=`, `!=` |
| `answer` | `question` plus `ranked` (Enneagram, instinct, Spiral) or `chosen` (Resonance) |
| `confidence` | Above 0, at most 1 |

A map with an unknown question, an unknown option or a bad confidence is refused with each mistake named.

## Cohort report

```json
{ "by": ["values"], "users": 20, "assigned": 11,
  "unassigned": { "size": 9, "members": ["..."], "why": "..." },
  "cohorts": [
    { "cohort": "values:blue", "label": "Order-and-duty", "size": 3, "share": 0.15,
      "confidence": 0.82, "members": ["b_002", "b_004", "b_005"], "reach": [ ... ], "meaning": [ ... ] }
  ] }
```
