# Checking a map

A signal map is a theory. This is how to find out how good it is.

## 1. Ask a sample the real questions

Show the questions to a few hundred users, in the product or by email. Ten Spiral Dynamics questions take about three minutes. Get the questions with:

```sh
node scripts/eight-ball.mjs questions spiral
```

Tell users what it is for. Let them rank the three options for each question.

## 2. Score their own answers

Save what they chose in the usual format, with no `confidence` field (it defaults to 1):

```json
[ { "id": "u_1041", "answers": [ { "question": "AS_Q1", "ranked": ["opt_b", "opt_c", "opt_a"] } ] } ]
```

```sh
node scripts/eight-ball.mjs cohorts self.json --by values > self-cohorts.json
```

## 3. Run the map on the same users

```sh
node scripts/eight-ball.mjs signals sample-facts.csv --map map.json > mapped.json
node scripts/eight-ball.mjs cohorts mapped.json --by values > map-cohorts.json
```

## 4. Compare

For users placed by both, how often do they land in the same cohort?

With eight levels, chance agreement is low, around one in eight if cohorts were even. Agreement well above that means the map is picking up something real. Agreement near it means the map is noise.

Then look rule by rule. For each rule, of the users it fired on, how many chose that option first themselves? Drop the rules that do no better than chance. Raise the confidence of the ones that do well.

## 5. Say what you found

Report the agreement rate with the cohorts. "The map agrees with users' own answers 46% of the time, against 13% by chance" is a statement someone can act on. Cohorts without that number are hypotheses, and should be called that.
