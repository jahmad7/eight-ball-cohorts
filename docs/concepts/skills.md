# Skills

Eight Ball Cohorts is nine skills. A skill is a folder with a `SKILL.md` that an agent loads when a request matches its description.

```
skills/
  eight-ball/                      the map, the program, the guides
  eight-ball-enneagram/            what drives a person
  eight-ball-spiral-dynamics/      what a person values
  eight-ball-western-astrology/
  eight-ball-vedic-astrology/
  eight-ball-chinese-astrology/
  eight-ball-numerology/
  eight-ball-human-design/
  eight-ball-gene-keys/
```

## The top-level skill

`eight-ball` is where an agent starts. It explains what each framework skill is for and when to use it, describes the two routes from data to answers, and holds:

- `scripts/eight-ball.mjs`: the one program every skill runs.
- `framework/`: the questions, traits and chart tables.
- `references/guide.md`: how to answer from data.
- `references/signals.md`: how to write a signal map.
- `references/playbook.md`: every cohort and how to reach it.
- `examples/`: a worked example.

## The framework skills

Each one covers a single framework: what it gives, what it needs, when a result is settled, what evidence works, and what caveats to report.

They do not carry their own copy of the program. They run the one inside `eight-ball`:

```sh
node ../eight-ball/scripts/eight-ball.mjs chart 1990-05-15 --only chinese
```

So install all nine side by side.

## Why split it up

An agent asked for a Human Design chart does not need the Enneagram questions in its context. An agent asked to cohort by values does not need astrology. Each skill loads only what its job needs, and the top-level skill is the index.
