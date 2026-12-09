# Example: a Bitcoin buying app

A made-up app where people buy Bitcoin, set up recurring buys, check the price and send coins to their own wallets. `users.csv` holds invented facts for twenty invented users. `map.json` is a signal map for it.

Every rule here is an illustration of the method. None has been checked against real people. The fact names are invented too: a real app's events will differ, and the map must be rewritten for them.

```
node scripts/eight-ball.mjs signals examples/bitcoin-app/users.csv --map examples/bitcoin-app/map.json --summary
node scripts/eight-ball.mjs signals examples/bitcoin-app/users.csv --map examples/bitcoin-app/map.json > answered.json
node scripts/eight-ball.mjs cohorts answered.json --by motivation --text
```

## The facts

| Fact | Meaning |
| --- | --- |
| `recurring_buy_months` | Months a recurring buy has been running |
| `recurring_buy_pauses` | Times they paused or cancelled it |
| `dip_buys` | One-off buys made within a day of a 5% price drop |
| `peak_buys` | One-off buys made within a day of a 5% price rise |
| `price_checks_per_day` | Times they opened the price screen per active day |
| `trades_per_month` | Buys and sells per month |
| `self_custody_share` | Share of bought coins later sent to their own wallet, 0 to 1 |
| `security_features_on` | Optional security settings turned on, out of 4 |
| `help_pages_before_first_buy` | Help and fee pages read before the first buy |
| `referrals_sent` | Referral links sent |
| `p2p_sends_per_month` | Sends to other users per month |
| `streak_days` | Longest run of daily check-ins |
| `learn_articles_read` | Articles read in the learning section |
| `days_to_first_buy` | Days between signing up and the first buy |

## What the example shows

Run it and 18 of the 20 users get at least one answer, but only 5 are placed by `motivation` and 11 by `values`. That gap is the honest result, not a fault:

- An Enneagram type needs at least four questions answered, and a user's events rarely speak to four. Most users here show one or two patterns.
- Spiral Dynamics needs three, and buying behaviour says more about values than about temperament, so more users settle there.

For an app like this, `values` and `focus` are the lenses event data supports best. `motivation` needs richer evidence, such as what people write.

## Designing cohorts for it

`cohorts.json` holds six cohorts designed from what `explore` shows, named for this app: Dip hunters, Scholars, Climbers, Connectors, Watchers, Stackers.

```
node scripts/eight-ball.mjs explore answered.json
node scripts/eight-ball.mjs assign answered.json --def examples/bitcoin-app/cohorts.json --leaning --text
```

With settled results only, 11 users are placed and two cohorts are empty. Counting leanings, 17 are placed across all six, and the report marks which cohorts rest mostly on leanings.
