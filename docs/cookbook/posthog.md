# PostHog events

From an events table to cohorts, and back into PostHog. The same shape works for Amplitude, Mixpanel or a warehouse.

## 1. List your events

Ask your agent to list the events you track and what each means. This is the raw material for facts. Leave out identity properties: age, location, device.

## 2. Build the facts table

One SQL query in PostHog, grouped by person. Adapt the event names to yours:

```sql
SELECT
  person_id AS id,
  countIf(event = 'recurring_buy_executed')                          AS recurring_buys,
  countIf(event = 'recurring_buy_paused')                            AS recurring_buy_pauses,
  countIf(event = 'price_screen_viewed') / uniq(toDate(timestamp))   AS price_checks_per_day,
  countIf(event = 'referral_sent')                                   AS referrals_sent,
  countIf(event = 'help_article_viewed')                             AS help_articles_read
FROM events
WHERE timestamp > now() - INTERVAL 180 DAY
GROUP BY person_id
HAVING count() >= 20
```

Export the result as CSV. `person_id` is PostHog's own id, not a name or an email.

`HAVING count() >= 20` drops users with almost no activity. They would be unassigned anyway.

## 3. Write the map

Ask your agent:

```md
Use the eight-ball skill. Here are our facts and what each means.
Write a signal map for the Spiral Dynamics questions. Explain each rule.
Then show me the summary before building any cohorts.
```

Read the rules. You know your product; the agent does not. Remove any rule you cannot defend.

## 4. Check reach, then build

```sh
node scripts/eight-ball.mjs signals facts.csv --map map.json --summary
node scripts/eight-ball.mjs signals facts.csv --map map.json > answered.json
node scripts/eight-ball.mjs cohorts answered.json --by values > cohorts.json
```

## 5. Send cohorts back

`cohorts.json` lists member ids per cohort. Write one CSV per cohort:

```sh
node -e '
const r = require("./cohorts.json");
for (const c of r.cohorts)
  require("fs").writeFileSync(c.cohort.replace(":", "-") + ".csv", "person_id\n" + c.members.join("\n") + "\n");
'
```

In PostHog, create a static cohort for each and upload its CSV. You can then target feature flags, experiments and messages by cohort.

## 6. Test before you believe it

Pick one cohort and one message change the playbook suggests. Run it as an experiment against the default. A cohort is worth keeping when it changes what works.
