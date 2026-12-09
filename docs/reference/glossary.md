# Glossary

**Answer.** A statement that a user's data supports an option of a question, with a confidence and the evidence.

**Cohort.** Users who share a result on one or more lenses, written `lens:value`, such as `values:blue`.

**Confidence.** On an answer: how strongly the data supports it, 0 to 1. On a profile: how far the top trait leads the second. On a cohort: the average over its members.

**Evidence.** The short reason kept with an answer.

**Fact.** One measured thing about a user, such as `price_checks_per_day`. A column in the facts table.

**Framework.** One of the eight systems for describing a person.

**Lens.** One way of grouping users, drawn from a framework. `motivation` and `values` are lenses.

**Playbook.** For each behavioural cohort: what it wants, how to reach it, what to avoid. Untested starting points.

**Profile.** Everything worked out for one user.

**Rule.** One line of a signal map: conditions, an answer and a confidence.

**Settled.** A result with enough answered questions and a clear lead. Only settled results place a user in a cohort.

**Signal map.** A list of rules that turns a facts table into answers for every user at once.

**Skill.** A folder with a `SKILL.md` that an agent loads when a request matches its description.

**Unassigned.** Users not settled on every lens asked for.
