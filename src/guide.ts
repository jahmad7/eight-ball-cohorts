// What an agent needs to be told before it turns a user's data into answers.

import { LENSES } from "./cohorts.js";
import { QUESTIONS } from "./framework.js";
import { RULES } from "./profile.js";

const count = (f: string) => QUESTIONS.filter((q) => q.framework === f).length;

export const GUIDE = `# Answering Eight Ball Cohorts questions from a user's data

You are answering on a user's behalf. You have data about how they behave (orders, messages,
support tickets, usage, reviews, survey replies) and a set of questions about how a person reacts
in everyday situations. Your job is to say, for each question the data can speak to, which
reaction is most like this user.

## The questions

- ${count("enneagram")} Enneagram questions. Each gives three reactions; each reaction belongs to one type.
- ${count("instinct")} instinct questions. Each gives three reactions: security (sp), intensity (sx), belonging (so).
- ${count("spiral")} Spiral Dynamics questions. Each gives three reactions; each belongs to one level.
- ${count("resonance")} Resonance questions, two for each of seven dimensions. Each has four options from doing well to struggling.

Every option carries an "indicates" field naming the trait it is evidence for. Read the trait
descriptions (the traits command or tool) so you know what each one looks like in behaviour.

## How to answer

1. Read the scenario as a stand-in. The user was probably never in that exact situation. Ask what
   their data shows about how they act in situations of that kind. A question about a friend
   making plans without asking is about how they respond when their choice is taken from them.
2. Rank what the data supports, most like them first. Rank all three if you can. Rank one or two
   if that is all the evidence covers. First place counts three times, second twice, third once.
3. Give your confidence from 0 to 1. Use 1 only for repeated, direct behaviour. Use about 0.5 for
   one clear instance. Below 0.3, skip the question.
4. Write the evidence in a short phrase: what in the data led you there. It is kept for audit.
5. Skip any question the data says nothing about. A skipped question costs nothing. A guessed
   answer pushes the user into the wrong cohort.

## What counts as evidence

- What they did, repeatedly: bought, returned, cancelled, upgraded, shared, complained, came back.
- How they write: blunt or careful, warm or exact, long or short, asking or telling.
- What they ask about before deciding: proof, price, other people's views, how it works, what is new.
- What they said about themselves, in their own words.

What does not count: age, gender, location, income, ethnicity, religion, health, or anything
inferred from them. Do not use a name to guess anything. Do not use a birth date to answer these
questions: birth details go to the birth-chart frameworks, described below, and nowhere else.

## Birth details, if you hold them

Six more frameworks are worked out from when and where a person was born: Western astrology,
Vedic astrology, Chinese astrology, numerology, Human Design and Gene Keys. These are
calculated, not inferred, so there are no questions to answer. Send the details and read the
result.

- A birth date alone gives the Sun sign and its element, the Chinese animal and element, and the
  numerology life path.
- Add the time of birth and its time zone for the Moon sign, the nakshatra, and Human Design
  (type, authority, profile, gates) with the Gene Keys that follow from it.
- Add the latitude and longitude of the birthplace for the rising sign and the houses.
- Add the name given at birth for numerology's expression, soul urge and personality numbers.

Never guess a birth time, place or name, and never work one out from other data. A wrong time
gives a confident wrong answer. Leave out what you do not have: the result says what is then
uncertain. Only use birth details the user gave and agreed to have used this way.

## Answer format

    { "id": "user-123",
      "answers": [
        { "question": "AE_Q4", "ranked": ["opt_c", "opt_a"], "confidence": 0.7, "evidence": "Three support tickets naming what was broken and who should fix it" },
        { "question": "DIM_ENERGY_02", "chosen": "opt_b", "confidence": 0.5, "evidence": "Finishes most programmes they start, with gaps" }
      ],
      "birth": { "date": "1990-05-15", "time": "14:30", "timezone": "America/New_York", "lat": 40.71, "lng": -74.01 } }

Send answers, birth details, or both.

Use an id that is not the person's name or email.

## When a result counts

A result is only "settled", and a user only placed in a cohort, when:

- Enneagram: at least ${RULES.enneagram.questions} questions answered and the leading type ahead of the next by ${RULES.enneagram.confidence * 100}% of its score; or all ${RULES.enneagram.all} answered and the leader ahead at all.
- Spiral Dynamics: at least ${RULES.spiral.questions} questions answered with the same lead; or ${RULES.spiral.all} or more answered and the leader ahead at all.
- Instinct: at least ${RULES.instinct.questions} question answered with the same lead; or both answered and the leader ahead at all.
- Resonance: all seven dimensions answered at least once.

Users who do not meet these are reported as unassigned. That is the right outcome for thin data.

## Cohort lenses

${Object.entries(LENSES).map(([name, l]) => `- ${name}: ${l.about}`).join("\n")}

Lenses can be combined, such as motivation with values, but each one added makes cohorts smaller.

## Limits to be honest about

These frameworks describe tendencies. None of them is a validated measurement, and the
birth-chart frameworks have no scientific support at all. Answers inferred from behaviour are
weaker than a person answering for themselves. Treat cohorts as hypotheses to
test, and never use them to decide anything that matters to a person's life: credit, insurance,
employment, housing, pricing they cannot see, or access to a service.
`;
