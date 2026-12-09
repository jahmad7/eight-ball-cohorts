import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitepress";

const here = dirname(fileURLToPath(import.meta.url));
const VERSION = readFileSync(resolve(here, "..", "..", "VERSION"), "utf8").trim();
const REPO = "https://github.com/jahmad7/eight-ball-cohorts";

export default defineConfig({
  base: "/eight-ball-cohorts/",
  title: "Eight Ball Cohorts",
  description: "Agent skills that turn user behaviour into personality cohorts, so B2C companies can connect with their users.",
  cleanUrls: true,
  appearance: true,
  head: [["link", { rel: "icon", type: "image/svg+xml", href: "/eight-ball-cohorts/favicon.svg" }]],
  themeConfig: {
    logo: "/logo.svg",
    nav: [
      { text: "Docs", link: "/introduction" },
      { text: `v${VERSION}`, link: REPO },
      { text: "GitHub", link: REPO },
      { text: "Buy me a coffee", link: "https://buymeacoffee.com/junaidbuilds" },
    ],
    sidebar: [
      { text: "Introduction", link: "/introduction" },
      { text: "Getting Started", link: "/getting-started" },
      { text: "Thinking in Cohorts", link: "/thinking-in-cohorts" },
      {
        text: "Concepts",
        items: [
          { text: "Skills", link: "/concepts/skills" },
          { text: "Frameworks", link: "/concepts/frameworks" },
          { text: "Answers", link: "/concepts/answers" },
          { text: "Signal maps", link: "/concepts/signal-maps" },
          { text: "Cohorts", link: "/concepts/cohorts" },
          { text: "Designing cohorts", link: "/concepts/designing-cohorts" },
          { text: "Privacy", link: "/concepts/privacy" },
        ],
      },
      {
        text: "Cookbook",
        items: [
          { text: "Overview", link: "/cookbook/" },
          { text: "A Bitcoin app", link: "/cookbook/bitcoin-app" },
          { text: "PostHog events", link: "/cookbook/posthog" },
          { text: "Support messages", link: "/cookbook/support-messages" },
          { text: "Checking a map", link: "/cookbook/checking-a-map" },
        ],
      },
      {
        text: "Reference",
        items: [
          { text: "CLI", link: "/reference/cli" },
          { text: "File formats", link: "/reference/formats" },
          { text: "FAQ", link: "/reference/faq" },
          { text: "Glossary", link: "/reference/glossary" },
        ],
      },
    ],
    search: { provider: "local" },
    outline: [2, 3],
    footer: { message: 'MIT licensed. Cohorts are for how to communicate, never for deciding what someone is offered.', copyright: 'Find this useful? <a href="https://buymeacoffee.com/junaidbuilds" target="_blank" rel="noopener">Buy me a coffee</a>.' },
  },
});
