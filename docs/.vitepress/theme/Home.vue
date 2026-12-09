<script setup lang="ts">
import { withBase } from "vitepress";
import { ref } from "vue";

const INSTALL = `Install Eight Ball Cohorts and set up this project. Follow the instructions at
https://raw.githubusercontent.com/jahmad7/eight-ball-cohorts/main/INSTALL.md`;
const copied = ref(false);
async function copy() {
  try {
    await navigator.clipboard.writeText(INSTALL);
    copied.value = true;
    setTimeout(() => (copied.value = false), 1800);
  } catch { /* the text is selectable; nothing else to do */ }
}

const SKILLS = [
  ["Enneagram", "What drives them", "behaviour"],
  ["Spiral Dynamics", "What they value", "behaviour"],
  ["Western astrology", "Sun, Moon, rising", "birth details"],
  ["Vedic astrology", "Nakshatra, period", "birth details"],
  ["Chinese astrology", "Animal, element", "birth details"],
  ["Numerology", "Life path", "birth details"],
  ["Human Design", "Type, authority", "birth details"],
  ["Gene Keys", "Activation sequence", "birth details"],
];
</script>

<template>
  <div class="home">
    <section class="top">
      <div class="words">
        <p class="kicker">Agent skills for B2C teams</p>
        <h1>Know who you are talking to.</h1>
        <p class="lede">
          Eight Ball Cohorts turns what your users do into personality cohorts, so you can reach each one the way that suits them.
        </p>
        <p class="links">
          <a class="go" :href="withBase('/introduction')">Read the introduction</a>
          <a class="quiet" :href="withBase('/getting-started')">Getting started</a>
        </p>
      </div>
      <div class="toy"><EightBall /></div>
    </section>

    <section class="install">
      <div class="bar">
        <span>Give this to your agent</span>
        <button type="button" @click="copy">{{ copied ? "Copied" : "Copy" }}</button>
      </div>
      <pre>{{ INSTALL }}</pre>
    </section>

    <section class="steps">
      <h2>How it works</h2>
      <ol>
        <li>
          <h3>Your agent reads the behaviour</h3>
          <p>Orders, events, messages, reviews. It answers short questions about each user, and only the ones the data speaks to.</p>
        </li>
        <li>
          <h3>A signal map does it for everyone</h3>
          <p>Write down once which behaviour supports which answer. One command applies it to your whole user base.</p>
        </li>
        <li>
          <h3>You get cohorts you can talk to</h3>
          <p>Each with what it wants, how to reach it and what to avoid. Users the data says little about are left unassigned.</p>
        </li>
      </ol>
    </section>

    <section class="report">
      <h2>What comes back</h2>
      <div class="sheet">
        <div class="row head"><span>Cohort</span><span>Users</span><span>Reach them by</span></div>
        <div class="row"><span><b>Order and duty</b><i>values:blue</i></span><span>3</span><span>Rules, reliability, credentials. Be consistent.</span></div>
        <div class="row"><span><b>Power and impulse</b><i>values:red</i></span><span>4</span><span>Be bold and immediate. Offer wins and instant reward.</span></div>
        <div class="row"><span><b>Achievement and results</b><i>values:orange</i></span><span>3</span><span>Show results, data and the smart choice.</span></div>
        <div class="row hazy"><span><b>Unassigned</b><i>reply hazy</i></span><span>9</span><span>Not enough evidence. Left alone on purpose.</span></div>
      </div>
      <p class="note">From the worked example: twenty invented users of a Bitcoin app. <a :href="withBase('/cookbook/bitcoin-app')">See how it was made.</a></p>
    </section>

    <section class="eight">
      <h2>Eight frameworks, eight skills</h2>
      <p class="sub">One top-level skill tells your agent which to use. Two work from behaviour. Six work from birth details, for products whose users give them.</p>
      <ul>
        <li v-for="([name, gives, from], i) in SKILLS" :key="name">
          <span class="n">{{ i + 1 }}</span>
          <span class="name">{{ name }}</span>
          <span class="gives">{{ gives }}</span>
          <span class="from" :class="{ b: from === 'behaviour' }">{{ from }}</span>
        </li>
      </ul>
    </section>

    <section class="facts">
      <div>
        <h3>Runs where your data is</h3>
        <p>One bundled program on your own machine. No server, no account, nothing stored.</p>
      </div>
      <div>
        <h3>Honest about thin data</h3>
        <p>Every answer carries a confidence and its evidence. No label without enough of both.</p>
      </div>
      <div>
        <h3>For how you talk, not what you offer</h3>
        <p>Use cohorts for tone, timing and content. Never for limits, pricing or eligibility.</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home { max-width: 1040px; margin: 0 auto; padding: 24px 24px 96px; }
section { margin-top: 88px; }
h2 { font-family: var(--eb-serif); font-size: 30px; line-height: 1.15; font-weight: 600; letter-spacing: -0.01em; margin: 0 0 20px; border: 0; padding: 0; }
h3 { font-size: 17px; font-weight: 650; margin: 0 0 6px; }
p { margin: 0; }
a { color: inherit; }

.top { margin-top: 40px; display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 48px; align-items: center; }
.kicker { font-family: var(--eb-mono); font-size: 12.5px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--vp-c-text-2); }
h1 { font-family: var(--eb-serif); font-size: clamp(40px, 6.4vw, 68px); line-height: 1.02; font-weight: 600; letter-spacing: -0.02em; margin: 14px 0 20px; }
.lede { font-size: 19px; line-height: 1.55; color: var(--vp-c-text-2); max-width: 34em; }
.links { margin-top: 30px; display: flex; flex-wrap: wrap; align-items: center; gap: 22px; }
.go { background: var(--eb-ink); color: var(--eb-paper); padding: 12px 20px; font-weight: 600; text-decoration: none; border-radius: 3px; box-shadow: 4px 4px 0 var(--vp-c-brand-1); transition: transform 0.12s, box-shadow 0.12s; }
.go:hover { transform: translate(2px, 2px); box-shadow: 2px 2px 0 var(--vp-c-brand-1); }
.quiet { font-weight: 600; text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 1.5px; }
.quiet:hover { color: var(--vp-c-brand-1); }

.install { border: 1.5px solid var(--eb-ink); border-radius: 3px; background: var(--eb-card); }
.install .bar { display: flex; justify-content: space-between; align-items: center; padding: 9px 14px; border-bottom: 1.5px solid var(--eb-ink); font-family: var(--eb-mono); font-size: 12.5px; letter-spacing: 0.08em; text-transform: uppercase; }
.install button { font: inherit; letter-spacing: inherit; text-transform: inherit; padding: 3px 10px; border: 1.5px solid var(--eb-ink); border-radius: 2px; background: none; color: inherit; cursor: pointer; }
.install button:hover { background: var(--eb-ink); color: var(--eb-paper); }
.install pre { margin: 0; padding: 18px 16px; font-family: var(--eb-mono); font-size: 14px; line-height: 1.65; white-space: pre-wrap; word-break: break-word; }

.steps ol { list-style: none; margin: 0; padding: 0; counter-reset: s; display: grid; grid-template-columns: repeat(3, 1fr); border-top: 1.5px solid var(--eb-ink); }
.steps li { counter-increment: s; padding: 22px 24px 0 0; }
.steps li + li { padding-left: 24px; border-left: 1px solid var(--eb-rule); }
.steps li::before { content: counter(s); display: block; font-family: var(--eb-serif); font-size: 44px; line-height: 1; font-weight: 600; color: var(--vp-c-brand-1); margin-bottom: 14px; }
.steps p, .facts p { color: var(--vp-c-text-2); line-height: 1.6; font-size: 15.5px; }

.sheet { border-top: 1.5px solid var(--eb-ink); border-bottom: 1.5px solid var(--eb-ink); }
.row { display: grid; grid-template-columns: 1.1fr 70px 1.6fr; gap: 16px; padding: 14px 4px; align-items: baseline; }
.row + .row { border-top: 1px solid var(--eb-rule); }
.row.head { font-family: var(--eb-mono); font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--vp-c-text-2); padding: 9px 4px; }
.row.head span:nth-child(n) { font-family: var(--eb-mono); font-size: 12px; font-weight: 500; color: var(--vp-c-text-2); }
.row b { display: block; font-weight: 650; }
.row i { font-style: normal; font-family: var(--eb-mono); font-size: 12.5px; color: var(--vp-c-brand-1); }
.row span:nth-child(2) { font-family: var(--eb-serif); font-size: 22px; font-weight: 600; }
.row span:nth-child(3) { color: var(--vp-c-text-2); font-size: 15.5px; }
.row.hazy b, .row.hazy span:nth-child(2) { color: var(--vp-c-text-2); }
.row.hazy i { color: var(--vp-c-text-3); }
.note { margin-top: 12px; font-size: 14px; color: var(--vp-c-text-2); }
.note a { text-decoration: underline; text-underline-offset: 3px; }

.eight .sub { color: var(--vp-c-text-2); max-width: 44em; margin: -8px 0 22px; line-height: 1.6; }
.eight ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; column-gap: 40px; border-top: 1.5px solid var(--eb-ink); }
.eight li { display: grid; grid-template-columns: 26px 1fr auto; column-gap: 10px; padding: 13px 0; border-bottom: 1px solid var(--eb-rule); align-items: baseline; }
.eight .n { font-family: var(--eb-mono); font-size: 13px; color: var(--vp-c-text-3); grid-row: span 2; }
.eight .name { font-weight: 650; }
.eight .gives { grid-column: 2; color: var(--vp-c-text-2); font-size: 14.5px; }
.eight .from { grid-column: 3; grid-row: 1 / span 2; align-self: center; font-family: var(--eb-mono); font-size: 11.5px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--vp-c-text-2); border: 1px solid var(--eb-rule); padding: 2px 7px; border-radius: 2px; }
.eight .from.b { color: var(--eb-paper); background: var(--vp-c-brand-1); border-color: var(--vp-c-brand-1); }

.facts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 32px; border-top: 1.5px solid var(--eb-ink); padding-top: 24px; }

@media (max-width: 760px) {
  .home { padding: 8px 16px 64px; }
  section { margin-top: 60px; }
  .top { grid-template-columns: 1fr; gap: 28px; margin-top: 20px; }
  .toy { order: -1; max-width: 230px; margin: 0 auto; }
  .steps ol, .facts, .eight ul { grid-template-columns: 1fr; }
  .steps li, .steps li + li { padding: 20px 0 4px; border-left: 0; }
  .steps li + li { border-top: 1px solid var(--eb-rule); margin-top: 16px; }
  .row { grid-template-columns: 1fr 44px; }
  .row span:nth-child(3) { grid-column: 1 / -1; }
  .row.head span:nth-child(3) { display: none; }
  .facts { gap: 22px; }
}
</style>
