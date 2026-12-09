// Builds the generated parts of the skills from src/ and framework/:
//   - the one program every skill runs (skills/eight-ball/scripts/eight-ball.mjs) and its data
//   - the reference pages that list questions and traits, so they never drift from the data
// The SKILL.md files are written by hand. Run after any change:  npm run build

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { build } from "esbuild";

const top = "skills/eight-ball";
const program = `${top}/scripts/eight-ball.mjs`;
await build({
  entryPoints: ["src/cli.ts"], outfile: program, bundle: true, platform: "node", format: "esm", target: "node20",
  legalComments: "none", logLevel: "warning",
  banner: { js: "// Eight Ball Cohorts, built from src/. Do not edit: change the source and run npm run build." },
});
fs.rmSync(`${top}/framework`, { recursive: true, force: true });
fs.cpSync("framework", `${top}/framework`, { recursive: true });
fs.rmSync(`${top}/examples`, { recursive: true, force: true });
fs.cpSync("examples", `${top}/examples`, { recursive: true });

const run = (...args) => execFileSync("node", [program, ...args], { encoding: "utf8" });
const write = (file, text) => { fs.mkdirSync(file.slice(0, file.lastIndexOf("/")), { recursive: true }); fs.writeFileSync(file, text.trimEnd() + "\n"); };
const GENERATED = "<!-- Generated from framework/ by scripts/build-skills.mjs. Do not edit by hand. -->\n\n";

write(`${top}/references/guide.md`, run("guide"));

const questions = JSON.parse(fs.readFileSync("framework/questions.json", "utf8")).questions;
const traits = JSON.parse(fs.readFileSync("framework/traits.json", "utf8"));

/** One framework's questions as a page an agent can read without running anything. */
function questionPage(title, intro, frameworks) {
  let out = `${GENERATED}# ${title}\n\n${intro}\n`;
  for (const q of questions.filter((x) => frameworks.includes(x.framework))) {
    out += `\n## ${q.id}${q.dimension ? ` (${q.dimension})` : ""}\n\n${q.text}\n\n`;
    for (const o of q.options) {
      const points = o.indicates ? `evidence for **${o.indicates}**` : `score ${o.score}`;
      out += `- \`${o.id}\` ${o.label} — ${points}${o.description ? `. ${o.description}` : ""}\n`;
    }
  }
  return out;
}

write("skills/eight-ball-enneagram/references/questions.md", questionPage("Enneagram and instinct questions",
  "Rank the options a user's data supports, most like them first. Leave out options and whole questions the data does not speak to. Each type is offered in exactly three of the nine type questions.", ["enneagram", "instinct"]));
write("skills/eight-ball-spiral-dynamics/references/questions.md", questionPage("Spiral Dynamics questions",
  "Rank the options a user's data supports, most like them first. Leave out options and whole questions the data does not speak to.", ["spiral"]));
write(`${top}/references/resonance.md`, questionPage("Resonance questions",
  "Resonance scores how a person is doing now on seven dimensions, two questions each. Choose one option per question with `chosen`. These need evidence about the person's present state (what they say about their sleep, work, relationships, money), which event data almost never holds. Skip them unless you have it. With at least seven answered, the `need` lens groups users by the dimension where they score lowest.", ["resonance"]));

let types = `${GENERATED}# The nine Enneagram types\n`;
for (const [n, t] of Object.entries(traits.enneagram)) {
  types += `\n## type${n}: ${t.name}\n\n`;
  for (const [k, label] of [["coreDesire", "Wants"], ["coreFear", "Fears"], ["purposeTheme", "Drawn to"], ["atBest", "At best"], ["underStress", "Under stress"]]) if (t[k]) types += `- **${label}:** ${t[k]}\n`;
}
types += `\n# The three instincts\n\n`;
for (const [k, t] of Object.entries(traits.instincts)) types += `- **${k.toLowerCase()} (${t.label}):** ${t.purposeLens}\n`;
types += `\n# Wings\n\nA wing is the neighbouring type that scored higher.\n\n`;
for (const [k, t] of Object.entries(traits.wings)) types += `- **${k}:** ${t}\n`;
write("skills/eight-ball-enneagram/references/types.md", types);

let levels = `${GENERATED}# The Spiral Dynamics levels\n\nThe questions offer eight levels, purple to turquoise. Beige is described for completeness.\n`;
for (const [k, t] of Object.entries(traits.spiral)) {
  levels += `\n## ${k}: ${t.name}\n\n- **Sees the world as:** ${t.worldview}\n- **Expresses purpose through:** ${t.purposeExpression}\n- **Blind spot:** ${t.blindSpot}\n- **Moves on when:** ${t.transitionTo}\n`;
}
write("skills/eight-ball-spiral-dynamics/references/levels.md", levels);

const playbook = JSON.parse(fs.readFileSync("framework/playbook.json", "utf8"));
let lenses = `${GENERATED}# Cohort lenses and how to reach each cohort\n\n${playbook.note ?? ""}\n`;
for (const [lens, entries] of Object.entries(playbook)) {
  if (typeof entries !== "object") continue;
  lenses += `\n## ${lens}\n\n| Cohort | Called | Wants | Reach them by | Avoid |\n| --- | --- | --- | --- | --- |\n`;
  for (const [value, e] of Object.entries(entries)) lenses += `| \`${lens}:${value}\` | ${e.label} | ${e.wants ?? ""} | ${e.reach ?? ""} | ${e.avoid ?? ""} |\n`;
}
write(`${top}/references/playbook.md`, lenses);

const kb = Math.round(fs.statSync(program).size / 1024);
console.log(`Built skills: program ${kb} KB, ${fs.readdirSync("skills").length} skills.`);
