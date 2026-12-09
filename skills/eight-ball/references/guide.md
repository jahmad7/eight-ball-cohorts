# Answering Eight Ball Cohorts questions from a user's data

You are answering on a user's behalf. You have data about how they behave (orders, messages,
support tickets, usage, reviews, survey replies) and a set of questions about how a person reacts
in everyday situations. Your job is to say, for each question the data can speak to, which
reaction is most like this user.

## The questions

- 9 Enneagram questions. Each gives three reactions; each reaction belongs to one type.
- 2 instinct questions. Each gives three reactions: security (sp), intensity (sx), belonging (so).
- 10 Spiral Dynamics questions. Each gives three reactions; each belongs to one level.
- 14 Resonance questions, two for each of seven dimensions. Each has four options from doing well to struggling.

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

- Enneagram: at least 4 questions answered and the leading type ahead of the next by 20% of its score; or all 9 answered and the leader ahead at all.
- Spiral Dynamics: at least 3 questions answered with the same lead; or 8 or more answered and the leader ahead at all.
- Instinct: at least 1 question answered with the same lead; or both answered and the leader ahead at all.
- Resonance: all seven dimensions answered at least once.

Users who do not meet these are reported as unassigned. That is the right outcome for thin data.

## Cohort lenses

- motivation: Enneagram core type: what drives them. Nine cohorts.
- stance: How they go after what they want: assertive, compliant or withdrawn. Three cohorts.
- center: Where they decide from: gut, heart or head. Three cohorts.
- values: Spiral Dynamics dominant level: the worldview they judge offers by. Up to eight cohorts.
- focus: Enneagram instinct: security, intensity or belonging. Three cohorts.
- need: Their lowest Resonance dimension: where they most want things to be better. Seven cohorts.
- sun_sign: Western Sun sign. Needs a birth date. Twelve cohorts.
- sun_element: Element of the Sun sign: fire, earth, air or water. Needs a birth date. Four cohorts.
- moon_sign: Western Moon sign. Needs a birth date, time and time zone. Twelve cohorts.
- rising_sign: Western rising sign. Needs a birth date, time, time zone and place. Twelve cohorts.
- nakshatra: Vedic Moon nakshatra. Needs a birth date, time and time zone. Twenty-seven cohorts.
- chinese_animal: Chinese zodiac animal. Needs a birth date. Twelve cohorts.
- chinese_element: Chinese zodiac element. Needs a birth date. Five cohorts.
- life_path: Numerology life path number. Needs a birth date. Twelve cohorts.
- hd_type: Human Design type. Needs a birth date, time and time zone. Five cohorts.
- hd_authority: Human Design authority: how they are said to decide. Needs a birth date, time and time zone. Seven cohorts.
- hd_profile: Human Design profile, such as 1/3. Needs a birth date, time and time zone. Twelve cohorts.

Lenses can be combined, such as motivation with values, but each one added makes cohorts smaller.

## Limits to be honest about

These frameworks describe tendencies. None of them is a validated measurement, and the
birth-chart frameworks have no scientific support at all. Answers inferred from behaviour are
weaker than a person answering for themselves. Treat cohorts as hypotheses to
test, and never use them to decide anything that matters to a person's life: credit, insurance,
employment, housing, pricing they cannot see, or access to a service.
