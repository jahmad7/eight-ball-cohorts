# Signal maps

A signal map answers many users at once. It is a list of rules, each saying: when a user's facts look like this, their data supports this answer.

## Facts

A table with one row per user and one column per fact. The first column is the id.

```
id,recurring_buy_months,recurring_buy_pauses,price_checks_per_day
u_1041,14,0,2.1
u_2210,0,,11.5
```

An empty cell means the fact was not measured for that user. It supports nothing.

Good facts are rates and ratios, patterns over time, choices between alternatives, and things done without being prompted. Raw totals mostly measure how long someone has been a user.

## Rules

```json
{ "rules": [
  { "name": "Checks the price constantly but rarely trades: scans for what could go wrong",
    "when": [ { "fact": "price_checks_per_day", "is": ">=", "value": 8 },
              { "fact": "trades_per_month", "is": "<=", "value": 1 } ],
    "answer": { "question": "AE_Q3", "ranked": ["opt_b"] },
    "confidence": 0.45 }
] }
```

Every condition under `when` must hold. `is` is one of `>`, `>=`, `<`, `<=`, `=`, `!=`. When several rules fire on one question for one user, the most confident is used.

The rule's name becomes the evidence on every answer it produces, so write the reason into it.

## Check reach first

```sh
node scripts/eight-ball.mjs signals users.csv --map map.json --summary
```

This shows how many users each rule reaches and how many end up settled.

- A rule that reaches nearly everyone is measuring your product, not the person.
- A rule that reaches almost nobody is noise.
- If one cohort holds most users, one rule is probably deciding it.
- If few users settle, add rules for more questions. Do not raise confidence.

## Apply it

```sh
node scripts/eight-ball.mjs signals users.csv --map map.json > answered.json
node scripts/eight-ball.mjs cohorts answered.json --by values --text
```

## A map is a theory

It encodes what you believe behaviour means in your product. Check it against people answering for themselves: see [Checking a map](/cookbook/checking-a-map).
