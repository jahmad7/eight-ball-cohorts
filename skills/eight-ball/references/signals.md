# Signal maps: answering many users from event data

A signal map is a list of rules. Each rule says: when a user's facts look like this, their data supports this answer, with this much confidence. Written once, it answers every user in one pass.

## Step 1: build a table of facts

One row per user, one column per fact. The first column is the user's id. Facts are numbers, true or false, or short labels. Leave a cell empty when the fact was not measured for that user; an empty cell supports nothing.

```
id,recurring_buy_months,recurring_buy_pauses,price_checks_per_day,referrals_sent
u_1041,14,0,2.1,0
u_2210,0,,11.5,3
```

Get this from the analytics tool with one query that aggregates events per user. Good facts are:

- **Rates and ratios, not raw totals.** "Price checks per active day" says more than "price checks", which mostly measures how long someone has been a user.
- **Patterns over time.** Kept a habit through a bad stretch; came back after a gap; acted within an hour of something happening.
- **Choices between alternatives.** Which of two paths someone took says more than whether they used a feature at all.
- **Things done without being prompted.** Turning on an optional setting, reading the fine print, exporting their own data.

Leave out anything about who the person is as opposed to what they do: age, gender, location, income, device price.

## Step 2: write the map

```json
{ "rules": [
  { "name": "Kept a recurring buy going for six months without a pause",
    "when": [ { "fact": "recurring_buy_months", "is": ">=", "value": 6 },
              { "fact": "recurring_buy_pauses", "is": "=", "value": 0 } ],
    "answer": { "question": "AS_Q2", "ranked": ["opt_a"] },
    "confidence": 0.45 }
] }
```

- `when`: every condition must hold. `is` is one of `>`, `>=`, `<`, `<=`, `=`, `!=`.
- `answer`: a question id, and `ranked` (for Enneagram, instinct and Spiral questions) or `chosen` (for Resonance questions). Run `questions` to see ids and options.
- `confidence`: from just above 0 to 1.

How to write a good rule:

1. **Start from the question, not the event.** Read a question and its three options. Ask what a person who would choose each option does differently in this product. If two options would behave the same way, this product cannot answer that question; skip it.
2. **One rule supports one option.** Rank a second option only if the behaviour really points there too.
3. **Keep confidence low.** A single behavioural pattern is weak evidence of temperament. Use 0.3 to 0.5 for most rules, and up to 0.7 only for a strong, repeated, unprompted pattern. Never 1.
4. **Cover each trait from more than one question.** An Enneagram type is offered in exactly three questions, and a settled result needs at least four questions answered. A user needs rules firing on several questions before they are placed.
5. **Write the reason into the name.** The name appears as the evidence on every answer it produces.
6. **Do not write a rule you cannot explain.** If you find yourself pairing a behaviour with a trait because both sound similar, leave it out.

When several rules fire on the same question for one user, the most confident one is used.

## Step 3: check reach before building cohorts

```
node scripts/eight-ball.mjs signals users.csv --map map.json --summary
```

This reports how many users each rule reaches and how many end up with a settled result. Read it critically:

- A rule that reaches nearly everyone is measuring the product, not the person. Tighten it or drop it.
- A rule that reaches almost nobody is noise. Loosen it or drop it.
- If one cohort holds most users, a single dominant rule is probably deciding it. Look at which.
- If few users are settled, that is honest. Add rules for more questions; do not raise confidence to force it.

## Step 4: build the cohorts

```
node scripts/eight-ball.mjs signals users.csv --map map.json > answered.json
node scripts/eight-ball.mjs cohorts answered.json --by motivation --text
```

## Step 5: check the map against real answers

A map is a set of guesses about what behaviour means. The only way to know how good it is: ask a sample of users, a few hundred if possible, the real questions, score their own answers, and compare with what the map said about the same people. Where they disagree, fix or remove the rule. Until that is done, describe the cohorts as hypotheses.
