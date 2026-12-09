# Introduction

This page walks through the idea behind Eight Ball Cohorts. To jump straight to installing, head to [Getting Started](/getting-started).

---

## What if behaviour could tell you who you are talking to?

You have two users. Both bought the same thing last month.

One set up a recurring order eighteen months ago and has never touched it. The other opens the app eleven times a day, reads every help page, and has still only bought once.

You send them both the same email: "Flash sale. 24 hours only."

The first one does not care about urgency. They made a plan and they are keeping it. The second one reads a countdown timer as pressure, and pressure is what they were checking for.

You already knew these two were different. It is in your data. What you did not have was a name for the difference, or a way to act on it for a hundred thousand users.

## Demographics do not have the answer

The usual segments are age, location, plan and spend. They say what a user *is* and what they *have*. They do not say what a user is *after*.

Personality frameworks do. The Enneagram describes what drives a person. Spiral Dynamics describes what they value. They are not exact science, but they give you a working vocabulary: this person wants safety, that one wants to win, that one wants to be left alone to decide.

The catch is that these frameworks expect a person to sit down and take a quiz. Your users will not.

## So let an agent take the quiz for them

The questions in these frameworks are stand-ins. "A friend made plans without asking you. What do you do?" is really asking: how do you respond when a choice is taken from you?

Your data can answer that. Not for everyone, and not with certainty, but for a lot of people:

```json
{ "question": "AS_Q5",
  "ranked": ["opt_a"],
  "confidence": 0.45,
  "evidence": "Kept a recurring buy going 18 months without a pause" }
```

An agent reads what you know about a user and answers the questions that data speaks to. It skips the rest. A program scores the answers into a profile.

## Then do it for everyone

Reading users one at a time works for a few hundred. For a whole user base, the agent writes the reasoning down once, as a **signal map**:

```json
{ "name": "Kept a recurring buy going without a pause: keeps their word",
  "when": [ { "fact": "recurring_buy_months", "is": ">=", "value": 6 },
            { "fact": "recurring_buy_pauses", "is": "=", "value": 0 } ],
  "answer": { "question": "AS_Q5", "ranked": ["opt_a"] },
  "confidence": 0.45 }
```

One query builds a table of facts per user. One command applies the map to all of them. No model reads each user.

## Cohorts you can talk to

```
Order-and-duty  (values:blue)
  3 users, 15.0% of all, confidence 0.82
  Wants: To do the right thing by a clear standard
  Reach: Lean on rules, reliability, credentials. Be consistent.
  Avoid: Irreverence and moral vagueness.
```

Each cohort comes with what it wants, how to reach it and what to avoid. Those are starting points to test, not findings.

## What this is

Eight Ball Cohorts is nine agent skills:

- One top-level skill, `eight-ball`, that explains the rest and holds the program.
- Eight framework skills. Two work from behaviour. Six work from birth details, for products whose users give them.

It runs on your machine. There is no server and nothing is stored.

## What this is not

It is not a validated psychological instrument. It gives you hypotheses about your users, with a confidence on each one, and leaves alone the users your data says little about. Use it to decide how to talk to people. Do not use it to decide what they are offered.

Next: [Getting Started](/getting-started).
