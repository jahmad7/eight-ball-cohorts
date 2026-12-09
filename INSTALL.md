# Install Eight Ball Cohorts

Eight Ball Cohorts is a set of agent skills that turn what a business knows about its users into personality cohorts. There is one top-level skill, `eight-ball`, and eight framework skills beside it. They all run one bundled program on this machine. Nothing is sent anywhere and nothing is stored.

You are the agent doing the install. Work through the steps in order. Each has a skip condition; if the check passes, move on.

## How it works

1. You turn a user's data into answers to short questions about how a person reacts to everyday situations. You answer only what the data speaks to.
2. The program scores the answers into a profile per user.
3. The program groups users into cohorts and says how to reach each one.

For thousands of users you do not read each one. You write a signal map (rules from data patterns to answers) and apply it to everyone at once.

---

## Setup

### 1. Check Node

**Skip if:** `node --version` prints v20 or newer.

Otherwise tell the user Node 20 or newer is needed and stop. Do not install it without asking.

### 2. Install the skills

**Skip if:** `eight-ball/SKILL.md` and all eight `eight-ball-*/SKILL.md` files exist in the project's skills folder.

Find the skills folder: use `.claude/skills/` if the project has a `.claude/` folder, otherwise `.agents/skills/`. Create it if it does not exist.

```sh
git clone --depth 1 https://github.com/jahmad7/eight-ball-cohorts /tmp/eight-ball-cohorts
cp -R /tmp/eight-ball-cohorts/skills/* <skills folder>/
rm -rf /tmp/eight-ball-cohorts
```

Copy all nine folders. The framework skills run the program inside `eight-ball`, so they must sit beside it.

### 3. Verify

**Skip if:** this has already printed a version in this session.

```sh
node <skills folder>/eight-ball/scripts/eight-ball.mjs version
```

Then run the worked example, from inside `<skills folder>/eight-ball`:

```sh
node scripts/eight-ball.mjs signals examples/bitcoin-app/users.csv --map examples/bitcoin-app/map.json > /tmp/answered.json
node scripts/eight-ball.mjs cohorts /tmp/answered.json --by values --text
```

It should report 20 users with 11 placed.

### 4. Read the top-level skill

Read `<skills folder>/eight-ball/SKILL.md` and `<skills folder>/eight-ball/references/guide.md`. They tell you which framework skill to use and how to answer from data.

### 5. Ask the user what they have

Do not start on their data yet. Ask:

- What do you know about your users: analytics events, orders, messages, reviews, survey replies?
- Roughly how many users?
- What will the cohorts be used for?

Then tell them the route you recommend (read each user, or a signal map) and what to expect: users with thin data will be left unassigned, and that is the correct result.

### 6. Say what was installed

Tell the user: nine skills were added to the skills folder, nothing else in the project was changed, and nothing leaves this machine.

---

## Ground rules

Hold to these on every run, and say them to the user when you report results.

- Use ids that are not names or emails. Do not write names, emails or raw messages into files you create.
- Skip a question when the data does not speak to it. Never guess to fill a profile.
- Cohorts are for how to communicate. Do not use them to decide credit, limits, pricing, eligibility or employment.
- Only use birth details a user gave for this purpose. A date of birth collected for identity or age checks was not.
- These frameworks describe tendencies. They are not validated measurements.
