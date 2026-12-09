# CLI

One program, inside the top-level skill:

```sh
node scripts/eight-ball.mjs <command>
```

Output is JSON unless noted. Nothing is sent anywhere.

## Reading the framework

| Command | Gives |
| --- | --- |
| `guide` | How to answer the questions from a user's data. Text. |
| `questions [framework]` | The questions. `framework`: `enneagram`, `instinct`, `spiral`, `resonance` |
| `traits` | What each Enneagram type, instinct and Spiral level looks like |
| `template [framework]` | An empty answer sheet for one user |

## Scoring

| Command | Gives |
| --- | --- |
| `score <file>` | A profile for each user in a JSON file. `-` reads standard input. |
| `cohorts <file>` | Users grouped into cohorts |
| `describe <cohort>` | What a cohort means and how to reach it, such as `values:blue` |

Options for `cohorts`:

| Option | Meaning |
| --- | --- |
| `--by <lenses>` | Comma-separated lenses, up to three. Default `motivation`. |
| `--min-size <n>` | Fold cohorts smaller than `n` into unassigned. Default 1. |
| `--text` | A readable summary |

## Many users at once

```sh
node scripts/eight-ball.mjs signals <table> --map <map> [--summary]
```

`<table>` is a CSV or JSON table of users and facts. `<map>` is a JSON signal map. Without `--summary` it prints users with answers, ready for `score` or `cohorts`. With it, it prints how many users each rule reaches and how many settle.

## Birth charts

```sh
node scripts/eight-ball.mjs chart <date> [time] [zone] [lat] [lng] [--only <framework>]
node scripts/eight-ball.mjs chart <file.json> [--only <framework>]
node scripts/eight-ball.mjs meanings <framework>
```

`--only` takes `western`, `vedic`, `chinese`, `numerology`, `human_design` or `gene_keys`. `meanings` takes `western`, `vedic`, `numerology`, `chinese` or `human_design`.

## Other

`help`, `version`.
