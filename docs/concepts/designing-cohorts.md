# Designing cohorts

The frameworks measure your users. They do not decide what your cohorts are. Maybe you want twelve types to build comms and features around. Maybe you want them named in your product's language. Maybe you do not know how many you have and want to find out.

Your agent does that with you. The skills give it two tools and a method.

## Ask for it

```md
Use the eight-ball skill. Profile our users from our event data, then help us
work out how many personality cohorts we really have. We are hoping for about
twelve. Name them in our language and tell us what you would build for each.
```

## What the agent does

**1. Profiles the users** from your data, as usual.

**2. Explores.**

```sh
node scripts/eight-ball.mjs explore answered.json
```

For each lens this shows how many users have a settled result, how many are leaning one way on thinner evidence, and how they split. It also shows which combinations of two lenses really occur in your users.

**3. Proposes cohorts.** Each is a name, a plain description and a rule:

```json
{ "cohorts": [
  { "id": "watchers", "name": "Watchers",
    "about": "Check the price often, act rarely. Want reassurance first.",
    "match": { "values": ["blue"], "motivation": ["type6", "type5", "type1"] } },
  { "id": "stackers", "name": "Stackers",
    "about": "Set a recurring buy and leave it alone.",
    "match": { "values": ["blue"] } }
] }
```

A user matches when, for every lens in `match`, their value is one of those listed. Rules are tried in order and the first match wins.

**4. Assigns and checks.**

```sh
node scripts/eight-ball.mjs assign answered.json --def cohorts.json --leaning --text
```

```
20 users, 17 placed in 6 of 6 cohorts, 1 fit none, 2 unassigned.

Dip hunters  (dip-hunters)  4 users, 20.0%
  Act the moment the price moves. Want speed and a win.
  Rule: values is red
Stackers  (stackers)  5 users, 25.0%, 3 on a leaning
  Set a recurring buy and leave it alone.
  Rule: values is blue
```

The report flags empty cohorts, any cohort holding over 40% of users, users who have a reading but fit no cohort, and users who fit two.

**5. Revises with you** until every cohort is one you would act on.

## How many is the right number

There is no correct number. There is the number your data supports and your team can act on.

- **Your data sets the ceiling.** Count the groups that each hold a real share of users. That is what the evidence supports today.
- **Your team sets the floor.** A cohort earns its place when you would do something different for it. Two groups that get the same treatment are one cohort.
- **If you want more than the data supports**, the agent should say so, give you the number it does support, and tell you what would get you the rest: richer data, or asking users the questions directly.

A common path: launch with the five or six the data can carry, add a short in-app quiz, and grow toward twelve as the evidence comes in.

## Settled and leaning

A result is settled when the evidence meets the framework's own bar. A user is leaning when there is some evidence and one trait leads, but not enough to settle.

`assign` places only settled users by default. Add `--leaning` to place leaning users too. That covers more of your user base with less certainty, and the report says how many in each cohort rest on a leaning.

## What you get at the end

For each cohort: who they are, what they want, how to talk to them, what to avoid, and what to build for them, written for your product. Plus the member ids, to send back to your analytics tool.

The cohorts are a design built on inferred traits. They prove themselves when something aimed at one cohort works better for that cohort than for everyone else.
