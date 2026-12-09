<script setup lang="ts">
// The toy, seen from the window side. Press it and it shakes and gives another answer:
// a cohort when the data is clear, and "reply hazy" when it is not.
import { ref } from "vue";

const ANSWERS = [
  ["ORDER", "AND DUTY"],
  ["WANTS", "TO WIN"],
  ["REPLY HAZY", "UNASSIGNED"],
  ["OWN", "PACE"],
  ["SECURITY", "FIRST"],
  ["ASK FOR", "MORE DATA"],
  ["ACTS ON", "IMPULSE"],
  ["SIGNS POINT", "TO BLUE"],
];
const at = ref(0);
const shaking = ref(false);
const faded = ref(false);

function shake() {
  if (shaking.value) return;
  shaking.value = true;
  faded.value = true;
  setTimeout(() => {
    let next = at.value;
    while (next === at.value) next = Math.floor(Math.random() * ANSWERS.length);
    at.value = next;
    faded.value = false;
  }, 420);
  setTimeout(() => (shaking.value = false), 700);
}
</script>

<template>
  <button class="ball" :class="{ shaking }" type="button" aria-label="Shake the eight ball for another answer" @click="shake">
    <svg viewBox="0 0 320 320" aria-hidden="true">
      <defs>
        <radialGradient id="eb-shell" cx="32%" cy="26%" r="85%">
          <stop offset="0" stop-color="#55555e" /><stop offset=".3" stop-color="#1a1a1f" /><stop offset="1" stop-color="#040405" />
        </radialGradient>
        <radialGradient id="eb-window" cx="50%" cy="45%" r="60%">
          <stop offset="0" stop-color="#0d1238" /><stop offset="1" stop-color="#03040d" />
        </radialGradient>
        <linearGradient id="eb-die" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#3b4bff" /><stop offset="1" stop-color="#1b27b8" />
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="304" rx="96" ry="9" class="shadow" />
      <circle cx="160" cy="156" r="150" fill="url(#eb-shell)" />
      <circle cx="160" cy="160" r="82" fill="#000" />
      <circle cx="160" cy="160" r="76" fill="url(#eb-window)" />
      <g class="die" :class="{ faded }">
        <path d="M160 100 L222 204 L98 204 Z" fill="url(#eb-die)" stroke="#6d79ff" stroke-width="1.5" stroke-linejoin="round" />
        <text x="160" y="172" text-anchor="middle" class="line">{{ ANSWERS[at][0] }}</text>
        <text x="160" y="190" text-anchor="middle" class="line">{{ ANSWERS[at][1] }}</text>
      </g>
      <ellipse cx="98" cy="62" rx="46" ry="17" transform="rotate(-34 98 62)" fill="#fff" opacity=".13" />
    </svg>
    <span class="hint">Press to shake</span>
  </button>
</template>

<style scoped>
.ball { display: block; width: 100%; max-width: 340px; margin: 0 auto; padding: 0; border: 0; background: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.ball svg { display: block; width: 100%; height: auto; }
.ball:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 6px; border-radius: 12px; }
.shadow { fill: #000; opacity: 0.16; }
.dark .shadow { opacity: 0.5; }
.line { font-family: var(--eb-mono); font-size: 11.5px; font-weight: 700; letter-spacing: 0.06em; fill: #fff; }
.die { transition: opacity 0.35s ease, transform 0.5s ease; transform-origin: 160px 170px; }
.die.faded { opacity: 0; transform: rotate(-14deg) scale(0.9); }
.shaking svg { animation: eb-shake 0.7s ease; }
.hint { display: block; margin-top: 6px; font-family: var(--eb-mono); font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--vp-c-text-3); }
@keyframes eb-shake {
  0%, 100% { transform: translateX(0) rotate(0); }
  15% { transform: translateX(-9px) rotate(-5deg); }
  30% { transform: translateX(8px) rotate(4deg); }
  45% { transform: translateX(-6px) rotate(-3deg); }
  60% { transform: translateX(5px) rotate(2deg); }
  80% { transform: translateX(-2px) rotate(-1deg); }
}
@media (prefers-reduced-motion: reduce) {
  .shaking svg { animation: none; }
  .die { transition: opacity 0.2s; }
  .die.faded { transform: none; }
}
</style>
