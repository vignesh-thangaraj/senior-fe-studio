#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ALLOWED_PRIORITIES, getRepoRoot, loadCurriculum, parseCliArgs } from "./lib/utils.mjs";

const EXPECTED_PRIORITIES = { P0: 10, P1: 5, P2: 1 };

const REQUIRED_TEMPLATES = [
  "TOPIC_META.schema.json",
  "README.template.md",
  "DECISION_LOG.template.md",
  "explainer.template.html",
  "explainer.template.svg",
  "angular-lab.component.template.ts",
  "angular-lab.spec.template.ts",
  "react-lab.page.template.tsx",
  "react-lab.test.template.tsx",
  "e2e-contract.spec.template.ts",
];

const REQUIRED_WORKBENCH = [
  "packages/contracts/src/index.ts",
  "apps/api/src/grid/grid.service.ts",
  "apps/api/src/grid/grid.controller.ts",
  "apps/angular-app/src/app/app.component.ts",
  "apps/angular-app/src/app/grid/shared-grid.component.ts",
  "apps/react-app/src/App.tsx",
  "apps/react-app/src/grid/SharedGridPage.tsx",
  "e2e/playwright.config.ts",
  "e2e/smoke.spec.ts",
];

export function validateRepo(repoRoot = getRepoRoot()) {
  const errors = [];
  const check = (cond, msg) => { if (!cond) errors.push(msg); };

  const curriculum = loadCurriculum(repoRoot);
  check(curriculum.version === "1.0", `Expected curriculum version 1.0, got ${curriculum.version}`);
  check(curriculum.status === "FINAL FROZEN", `Expected FINAL FROZEN status, got ${curriculum.status}`);
  check(curriculum.totalTopics === 16 && curriculum.topics?.length === 16, "curriculum must contain exactly 16 topics");

  const priorityCounts = {};
  const seenSlugs = new Set();

  (curriculum.topics ?? []).forEach((item, idx) => {
    const num = idx + 1;
    const expectedId = `FE-${String(num).padStart(2, "0")}`;
    const prefix = `${String(num).padStart(2, "0")}-`;
    check(item.id === expectedId, `Index ${idx}: expected ${expectedId}, got ${item.id}`);
    check(item.number === num, `${expectedId}: number mismatch`);
    check(ALLOWED_PRIORITIES.has(item.priority), `${expectedId}: invalid priority "${item.priority}"`);
    check(item.week >= 1 && item.week <= 4, `${expectedId}: week must be 1..4`);
    check(typeof item.slug === "string" && item.slug.startsWith(prefix) && /^\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug), `${expectedId}: invalid slug "${item.slug}"`);
    check(!seenSlugs.has(item.slug), `${expectedId}: duplicate slug "${item.slug}"`);
    seenSlugs.add(item.slug);
    for (const k of ["title", "question", "sharedFoundation", "angularDepth", "reactDepth", "proofOfDepth", "simulationSpec", "labSpec"]) {
      check(typeof item[k] === "string" && item[k].trim().length >= 15, `${expectedId}: missing or short "${k}"`);
    }
    priorityCounts[item.priority] = (priorityCounts[item.priority] ?? 0) + 1;
  });

  for (const [p, count] of Object.entries(EXPECTED_PRIORITIES)) {
    check(priorityCounts[p] === count, `Priority ${p}: expected ${count}, got ${priorityCounts[p] ?? 0}`);
  }

  for (const rel of REQUIRED_WORKBENCH) {
    check(fs.existsSync(path.join(repoRoot, rel)), `Missing workbench file: ${rel}`);
  }

  check(fs.existsSync(path.join(repoRoot, "docs", "learning-quality", "README.md")), "Missing docs/learning-quality/README.md");
  for (const docRel of ["AGENTS.md", "AGENT_SETUP.md", "skills/fe-studio-builder/SKILL.md"]) {
    const p = path.join(repoRoot, docRel);
    check(fs.existsSync(p), `Missing shared instruction file: ${docRel}`);
    if (fs.existsSync(p)) {
      check(fs.readFileSync(p, "utf8").includes("docs/learning-quality/README.md"), `${docRel} must reference docs/learning-quality/README.md`);
    }
  }

  const skillsRoot = path.join(repoRoot, "skills");
  const skillDirs = fs.readdirSync(skillsRoot, { withFileTypes: true }).filter((d) => d.isDirectory());
  check(skillDirs.length >= 3, `Expected >= 3 skills under skills/, found ${skillDirs.length}`);

  for (const d of skillDirs) {
    check(d.name.startsWith("fe-"), `Skill "${d.name}" must use fe-* prefix to stay isolated`);
    const file = path.join(skillsRoot, d.name, "SKILL.md");
    check(fs.existsSync(file), `Missing SKILL.md in skills/${d.name}`);
    if (!fs.existsSync(file)) continue;
    const raw = fs.readFileSync(file, "utf8");
    const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    check(Boolean(fm), `skills/${d.name}/SKILL.md missing YAML frontmatter`);
    if (fm) {
      const name = (fm[1].match(/^name:\s*(.+)$/m)?.[1] || "").trim().replace(/^["']|["']$/g, "");
      const desc = (fm[1].match(/^description:\s*(.+)$/m)?.[1] || "").trim().replace(/^["']|["']$/g, "");
      check(name === d.name && name.length <= 80, `skills/${d.name}/SKILL.md name mismatch or >80 chars`);
      check(desc.length >= 20 && desc.length <= 500, `skills/${d.name}/SKILL.md description must be 20..500 chars`);
    }
    check(!/file:\/\/\/Users\//.test(raw), `skills/${d.name}/SKILL.md contains local file:// path`);
  }

  for (const tpl of REQUIRED_TEMPLATES) {
    check(fs.existsSync(path.join(repoRoot, "templates", tpl)), `Missing template: templates/${tpl}`);
  }

  const expTpl = fs.readFileSync(path.join(repoRoot, "templates", "explainer.template.html"), "utf8");
  check(!/<(?:script|link|img|iframe)\b[^>]*(?:src|href)\s*=\s*["']https?:\/\//i.test(expTpl), "templates/explainer.template.html must have zero CDN assets");
  check(/<canvas\b/i.test(expTpl) && /<input\b/i.test(expTpl) && /<script\b/i.test(expTpl), "templates/explainer.template.html must include <canvas>, <input>, and <script>");
  check(/predict/i.test(expTpl) && /assess/i.test(expTpl) && /data-preset/i.test(expTpl), "templates/explainer.template.html must include presets, prediction prompt, and self-assessment");

  const svgTpl = fs.readFileSync(path.join(repoRoot, "templates", "explainer.template.svg"), "utf8");
  check(/<svg\b/i.test(svgTpl) && /@keyframes/i.test(svgTpl) && !/<script\b/i.test(svgTpl), "templates/explainer.template.svg must be zero-JS animated SVG");

  return { ok: errors.length === 0, errors, priorityCounts, skillCount: skillDirs.length };
}

function main() {
  const { flags } = parseCliArgs(process.argv.slice(2));
  const repoRoot = typeof flags.repo === "string" ? getRepoRoot(flags.repo) : getRepoRoot();
  const res = validateRepo(repoRoot);
  if (!res.ok) {
    console.error(`FAIL  validate-repo (${res.errors.length} error(s)):`);
    for (const e of res.errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log(`PASS  curriculum.fe.v1.json (16 topics: P0=10, P1=5, P2=1) + workbench + ${res.skillCount} isolated fe-* skills + ${REQUIRED_TEMPLATES.length} templates verified.`);
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) main();
