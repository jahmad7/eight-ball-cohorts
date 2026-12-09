<script setup lang="ts">
import { withBase } from "vitepress";
import { ref } from "vue";
import EightBall from "./EightBall.vue";

const INSTALL = `Install Eight Ball Cohorts and set up this project. Follow
https://raw.githubusercontent.com/jahmad7/eight-ball-cohorts/main/INSTALL.md`;
const copied = ref(false);
async function copy() {
  try {
    await navigator.clipboard.writeText(INSTALL);
    copied.value = true;
    setTimeout(() => (copied.value = false), 1800);
  } catch { /* the text can still be selected by hand */ }
}
</script>

<template>
  <div class="home">
    <div class="mark"><EightBall /></div>
    <h1>Talk to your customers, not at them.</h1>
    <p class="lede">Agent skills that turn what your users do into personality cohorts, so you can reach each one the way that suits them.</p>

    <p class="actions">
      <a class="primary" :href="withBase('/introduction')">Get started</a>
      <a class="secondary" href="https://github.com/jahmad7/eight-ball-cohorts" target="_blank" rel="noopener">View on GitHub</a>
    </p>
    <p class="coffee"><a href="https://buymeacoffee.com/junaidbuilds" target="_blank" rel="noopener">Buy me a coffee</a></p>

    <div class="ask">
      <p class="label">Ask your agent</p>
      <div class="box">
        <pre>{{ INSTALL }}</pre>
        <button type="button" @click="copy">{{ copied ? "Copied" : "Copy" }}</button>
      </div>
    </div>

    <div class="points">
      <div>
        <h2>Eight frameworks, eight skills</h2>
        <p>Enneagram and Spiral Dynamics from behaviour. Six more from birth details. One skill tells your agent which to use.</p>
      </div>
      <div>
        <h2>Runs where your data is</h2>
        <p>One small program on your own machine. No server, no account, nothing stored.</p>
      </div>
      <div>
        <h2>Honest about thin data</h2>
        <p>Users your data says little about are left unassigned, not guessed at.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home { max-width: 760px; margin: 0 auto; padding: 48px 24px 96px; text-align: center; }
.mark { margin: 0 auto 30px; }
h1 { font-size: clamp(34px, 6vw, 52px); line-height: 1.1; font-weight: 700; letter-spacing: -0.025em; margin: 0; }
.lede { margin: 18px auto 0; max-width: 32em; font-size: 19px; line-height: 1.6; color: var(--vp-c-text-2); }

.actions { margin: 32px 0 0; display: flex; justify-content: center; flex-wrap: wrap; gap: 12px; }
.actions a { padding: 11px 22px; border-radius: 999px; font-weight: 600; font-size: 15.5px; text-decoration: none; transition: background 0.15s, border-color 0.15s; }
.primary { background: var(--vp-c-brand-1); color: #fff; }
.primary:hover { background: var(--vp-c-brand-2); }
.secondary { color: var(--vp-c-text-1); border: 1px solid var(--vp-c-border); }
.secondary:hover { border-color: var(--vp-c-text-2); }

.coffee { margin: 18px 0 0; font-size: 14.5px; }
.coffee a { color: var(--vp-c-text-2); text-decoration: underline; text-underline-offset: 3px; }
.coffee a:hover { color: var(--vp-c-brand-1); }

.ask { margin: 56px auto 0; max-width: 620px; text-align: left; }
.label { margin: 0 0 8px 4px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-2); }
.box { position: relative; background: var(--vp-c-bg-soft); border-radius: 14px; padding: 18px 84px 18px 20px; }
.box pre { margin: 0; font-family: var(--vp-font-family-mono); font-size: 13.5px; line-height: 1.7; white-space: pre-wrap; word-break: break-word; color: var(--vp-c-text-1); }
.box button { position: absolute; top: 12px; right: 12px; padding: 5px 12px; border-radius: 999px; font-size: 13px; font-weight: 600; color: var(--vp-c-text-2); background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); cursor: pointer; }
.box button:hover { color: var(--vp-c-text-1); }

.points { margin-top: 72px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 36px; text-align: left; }
.points h2 { font-size: 16.5px; font-weight: 650; line-height: 1.35; margin: 0 0 8px; padding: 0; border: 0; letter-spacing: 0; }
.points p { margin: 0; font-size: 15px; line-height: 1.6; color: var(--vp-c-text-2); }

@media (max-width: 700px) {
  .home { padding: 28px 20px 72px; }
  .mark { max-width: 190px; }
  .points { grid-template-columns: 1fr; gap: 26px; margin-top: 56px; }
  .box { padding: 46px 18px 18px; }
}
</style>
