# Designing cohorts

The frameworks measure people. They do not decide what your cohorts are. That is design work, and it is yours to do with the person you are working for.

Use this when they ask for a number of cohorts ("give us twelve types"), for cohorts in their own language ("our Bitcoin personalities"), or when they do not know how many they have and want to find out.

A designed cohort is a name, a description, and a rule over the lenses:

```json
{ "id": "stackers", "name": "Stackers",
  "about": "Set a recurring buy and leave it alone.",
  "match": { "values": ["blue"], "focus": ["sp"] } }
```

A user matches when, for every lens in `match`, their value is one of those listed.

## 1. Profile the users first

Turn data into answers by either route in the main skill, so you have a users file with answers. Do not design cohorts before this. Cohorts designed from imagination describe the product team, not the users.

## 2. Explore

```
node scripts/eight-ball.mjs explore answered.json
```

This shows, for each lens, how many users have a **settled** result, how many are **leaning** (one trait leads, on thinner evidence), and how they split across values. It also shows which combinations of two lenses actually occur.

Read it for three things:

- **Which lenses cover most users.** Only those can carry a cohort. A lens that covers a tenth of users cannot define a cohort for everyone.
- **Where the big groups are.** A value holding 30% of users is a candidate cohort, or a candidate to split.
- **Which combinations are real.** If `values:blue` splits cleanly into `focus:sp` and `focus:so`, those are two cohorts. If a combination has three users in it, it is not a cohort.

## 3. Decide how many

There is no correct number. There is a number the data supports and the team can act on.

- **The data sets the ceiling.** Count the groups that each hold a meaningful share of users, roughly 5% or more. That is how many cohorts the evidence supports today.
- **The team sets the floor.** A cohort is only worth having if they would do something different for it. Ask what they would change. Two groups that get the same treatment are one cohort.
- **If they asked for more than the data supports, say so.** Give them the number it supports, and say what evidence would get them to the number they want: more questions answered, richer data, or asking users directly. Do not pad the count with cohorts nobody is in.
- **If they do not know, propose.** Offer the smallest set that covers most users, usually four to seven, and show what splitting further would look like.

## 4. Write the definitions

Save them as `cohorts.json`:

```json
{ "cohorts": [
  { "id": "watchers", "name": "Watchers", "about": "Check often, act rarely.",
    "match": { "values": ["blue"], "motivation": ["type6", "type5"] } },
  { "id": "stackers", "name": "Stackers", "about": "Set a recurring buy and leave it alone.",
    "match": { "values": ["blue"] } }
] }
```

- **Order matters.** Definitions are tried top to bottom and the first match wins. Put specific cohorts above general ones.
- **Name them in the business's language**, for what the people do or want. Not framework jargon: "Stackers", not "Blue SP".
- **Write `about` as a plain sentence** someone on the marketing team would recognise.
- **Use one lens per cohort where you can.** Each extra lens shrinks the cohort and needs more evidence per user.
- **List several values** in a lens to merge small neighbouring groups into one cohort.

## 5. Assign and read the result

```
node scripts/eight-ball.mjs assign answered.json --def cohorts.json --text
```

Add `--leaning` to also place users whose result is not settled but who lean one way. It covers more users with less certainty. The report says how many in each cohort rest on a leaning.

The report tells you where the design falls short:

- **Empty cohorts.** Nobody fits. Drop it or fix the rule.
- **A cohort over 40%.** Probably two cohorts. Look at a second lens inside it.
- **Unmatched users**, with what they look like. They have a reading but no cohort covers it. Add a cohort or widen a rule.
- **Overlaps.** Users who fit two cohorts. Check the order is what you meant.
- **Unassigned.** No usable evidence. Leave them.

Change the definitions and run again until every cohort is one the team would act on and most users with evidence are placed.

## 6. Describe each cohort for the team

For each cohort, write: who they are, what they want, how to talk to them, what to avoid, and what you would build or change for them. Start from the `reach` entries in the report and `describe <lens>:<value>`, then rewrite it for this product. The playbook is general; the team needs it in their terms.

## 7. Say what it rests on

Report with the cohorts:

- How many users each holds, and how many rest on a leaning.
- How many users fit no cohort and how many had no evidence.
- That the cohorts are a design built on inferred traits. They become trustworthy when a campaign or feature aimed at one works better for that cohort than for the rest.
- That cohorts are for how to communicate and what to build. Not for limits, pricing or eligibility.
