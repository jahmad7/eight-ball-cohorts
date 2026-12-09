# A Bitcoin app

The example that ships in `eight-ball/examples/bitcoin-app/`. A made-up app where people buy Bitcoin, set recurring buys, check the price and move coins to their own wallets.

Everything here is invented: the users, the fact names and the rules. It shows the method.

## The facts

`users.csv` has twenty users and fourteen facts each.

| Fact | Meaning |
| --- | --- |
| `recurring_buy_months` | Months a recurring buy has been running |
| `recurring_buy_pauses` | Times they paused or cancelled it |
| `dip_buys` | One-off buys within a day of a 5% price drop |
| `peak_buys` | One-off buys within a day of a 5% price rise |
| `price_checks_per_day` | Price screen opens per active day |
| `trades_per_month` | Buys and sells per month |
| `self_custody_share` | Share of coins later sent to their own wallet |
| `security_features_on` | Optional security settings on, out of 4 |
| `help_pages_before_first_buy` | Help and fee pages read before the first buy |
| `referrals_sent` | Referral links sent |
| `p2p_sends_per_month` | Sends to other users per month |
| `streak_days` | Longest run of daily check-ins |
| `learn_articles_read` | Articles read in the learning section |
| `days_to_first_buy` | Days from sign-up to first buy |

## The map

`map.json` has 43 rules. A few:

| Behaviour | Read as | Supports |
| --- | --- | --- |
| Recurring buy for 6+ months, never paused | Keeps their word | `blue`, order and duty |
| 3+ buys into price drops | The urge to just go for it | `red`, power and impulse |
| Long streak and active trading | Wants the best result to win | `orange`, achievement |
| Reads widely and holds their own coins | Works at depth, on their own terms | `yellow`, systems and independence |
| Checks the price constantly, rarely trades | Scans for what could go wrong | Enneagram type 6 |

## Run it

```sh
node scripts/eight-ball.mjs signals examples/bitcoin-app/users.csv \
  --map examples/bitcoin-app/map.json --summary
```

18 of 20 users get at least one answer. Settled: 11 on Spiral Dynamics, 9 on instinct, 5 on Enneagram.

```sh
node scripts/eight-ball.mjs signals examples/bitcoin-app/users.csv \
  --map examples/bitcoin-app/map.json > answered.json
node scripts/eight-ball.mjs cohorts answered.json --by values --text
```

| Cohort | Users |
| --- | --- |
| Power-and-impulse | 4 |
| Order-and-duty | 3 |
| Achievement-and-results | 3 |
| Systems-and-independence | 1 |
| Unassigned | 9 |

## What it shows

- **Values settle more than temperament.** 11 against 5. An Enneagram type needs four questions answered, and buying behaviour rarely speaks to four.
- **Nine users stay unassigned.** One has no data at all. The rest showed one or two patterns. Leaving them out is right.
- **Twenty users prove nothing.** This is a demonstration of the mechanics. A real map needs a real user base and a [check against real answers](/cookbook/checking-a-map).

## Naming the cohorts for your product

The cohort labels are general. For a Bitcoin app you might rename them for your own use: "Order-and-duty" becomes "Stackers", "Power-and-impulse" becomes "Dip hunters". The names are yours to choose; the cohort ids (`values:blue`) stay the same.
