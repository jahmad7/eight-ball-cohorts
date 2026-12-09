# Support messages

What users write is the best evidence there is. For a few hundred users with messages, reviews or survey replies, have the agent read each one.

## 1. Prepare

One file per user, or one file with a section per user, keyed by an id that is not a name or email. Strip names, emails, phone numbers and account numbers from the text first.

Remember that these messages pass through your agent's AI provider. See [Privacy](/concepts/privacy).

## 2. Ask the agent

```md
Use the eight-ball-enneagram skill. For each user in messages/, answer only
the questions their messages speak to. Quote the evidence briefly. Skip freely.
Save to users.json, then show cohorts by motivation.
```

## 3. What good answers look like

```json
{ "id": "u_3310",
  "answers": [
    { "question": "AE_Q9", "ranked": ["opt_c"], "confidence": 0.7,
      "evidence": "After a failed transfer, wrote directly asking for a manager and a straight answer" },
    { "question": "AE_Q1", "ranked": ["opt_a"], "confidence": 0.6,
      "evidence": "Objected to a setting being changed for them without asking" }
  ] }
```

Two answers do not settle a type. Four are needed. Most users with a handful of messages will stay unassigned on `motivation`, and that is correct.

## 4. Build

```sh
node ../eight-ball/scripts/eight-ball.mjs cohorts users.json --by motivation --text
```

## Use it to seed a map

A few hundred users typed from their own words are also a way to build a [signal map](/concepts/signal-maps). Look at what the users in each cohort do in the product that the others do not. Those differences are candidate rules, grounded in something better than a guess.
