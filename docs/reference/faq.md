# FAQ

## Is this scientifically valid?

No. The Enneagram and Spiral Dynamics are descriptive models, not validated measurements, and inferring them from behaviour adds more uncertainty. The birth-chart frameworks have no scientific support as descriptions of personality.

What this gives you is a structured set of hypotheses about your users, each with a confidence and the evidence behind it. Whether a cohort is useful is something you find out by testing it.

## Why are so many users unassigned?

Because your data says little about them, and a label you cannot support is worse than none. See [Thinking in Cohorts](/thinking-in-cohorts). To place more users, add rules for more questions or find richer data. Do not raise confidence.

## Why does Spiral Dynamics settle more often than the Enneagram?

It needs three answered questions, not four, and product behaviour says more about values than temperament.

## Do I need all nine skills?

Install all nine. They are small, and the framework skills need the top-level one beside them. Your agent only loads the ones a request calls for.

## Does my data leave my machine?

Not through these skills. They make no network requests. What your agent sends to its AI provider is a separate matter: see [Privacy](/concepts/privacy).

## Can I have my own cohorts, with my own names?

Yes, and any number of them. The frameworks measure your users; your agent then designs cohorts on top: a name, a description and a rule over the lenses. See [Designing cohorts](/concepts/designing-cohorts).

## How many cohorts should I have?

As many as your data supports and your team would treat differently. Your agent can work this out with you: `explore` shows where the real groups are.

## Can I add my own framework?

Not without editing the source. The questions and traits live in `framework/`; the scoring is in `src/`.

## Can I use this for credit, pricing or eligibility?

No. Cohorts are for how to communicate.

## Why "Eight Ball"?

Eight frameworks. And like the toy, it gives you an answer to try, not a fact to rely on.
