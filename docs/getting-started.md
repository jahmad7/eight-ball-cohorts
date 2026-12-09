# Getting Started

## Install with your agent

Give this to your agent, in the project where your user data is:

```md
Install Eight Ball Cohorts and set up this project. Follow the instructions at
https://raw.githubusercontent.com/jahmad7/eight-ball-cohorts/main/INSTALL.md
```

It installs nine skills, runs the worked example to check them, and asks what data you have.

## Install by hand

You need Node 20 or newer.

```sh
git clone --depth 1 https://github.com/jahmad7/eight-ball-cohorts
cp -R eight-ball-cohorts/skills/* .claude/skills/
```

Use `.agents/skills/` if your agent reads skills from there. Copy all nine folders: the framework skills run the program inside `eight-ball`, so they must sit beside it.

## Run the example

From inside the `eight-ball` skill folder:

```sh
node scripts/eight-ball.mjs signals examples/bitcoin-app/users.csv \
  --map examples/bitcoin-app/map.json > answered.json

node scripts/eight-ball.mjs cohorts answered.json --by values --text
```

You should see 20 users, 11 placed into four cohorts, and 9 unassigned. That gap is the point: see [Thinking in Cohorts](/thinking-in-cohorts).

## Use it on your data

Ask your agent:

```md
Use the eight-ball skill to cohort our users by what they value.
Our event data is in PostHog. Start by telling me what you need.
```

The agent will:

1. Ask what data you have and how many users.
2. Pick a route: read each user, or write a [signal map](/concepts/signal-maps).
3. Show how many users the data can speak about before building anything.
4. Build cohorts and tell you how many users were left unassigned.

## Where to go next

- [Thinking in Cohorts](/thinking-in-cohorts): the mental model.
- [A Bitcoin app](/cookbook/bitcoin-app): the worked example, step by step.
- [PostHog events](/cookbook/posthog): from an events table to cohorts and back.
