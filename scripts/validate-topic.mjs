#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import {
  ALLOWED_PRIORITIES,
  getRepoRoot,
  listTopicDirs,
  loadCurriculum,
  parseCliArgs,
} from "./lib/utils.mjs";

const REQUIRED_README_SECTIONS = [
  { label: "Section 1 (Production Failure & Core Question)", regex: /^##\s+1\.\s+/m },
  { label: "Section 2 (Shared JS & Browser Mechanism)", regex: /^##\s+2\.\s+/m },
  { label: "Section 3 (Angular vs React Decision Matrix)", regex: /^##\s+3\.\s+/m },
  { label: "Section 4 (Predict-First Experiments)", regex: /^##\s+4\.\s+/m },
  { label: "Section 5 (Paired Code Lab Walkthrough)", regex: /^##\s+5\.\s+/m },
  { label: "Section 6 (Misconceptions, Transfer Challenge & Official References)", regex: /^##\s+6\.\s+/m },
];

const DISALLOWED_PATTERNS = [
  {
    label: "Unreplaced template placeholder",
    regex: /\{\{(ID|NUMBER|PRIORITY|WEEK|SLUG|TITLE|QUESTION|SHARED_FOUNDATION|ANGULAR_DEPTH|REACT_DEPTH|PROOF_OF_DEPTH|SIMULATION_SPEC|LAB_SPEC)\}\}/,
  },
  { label: "Placeholder TODO text", regex: /\bTODO:\s*Replace with/i },
];

const REQUIRED_FILES = [
  "README.md",
  "TOPIC_META.json",
  "DECISION_LOG.md",
  "assets/explainer.svg",
  "explainer/index.html",
  "angular/lab.component.ts",
  "angular/lab.spec.ts",
  "angular/reference/lab.component.ts",
  "react/LabPage.tsx",
  "react/LabPage.test.tsx",
  "react/reference/LabPage.tsx",
  "e2e/contract.spec.ts",
];

export function resolveTopicPath(target, repoRoot = getRepoRoot()) {
  if (!target) throw new Error("Missing topic path (e.g., topics/01-js-ts-runtime-event-loop)");
  if (path.isAbsolute(target) && fs.existsSync(target)) return target;
  const direct = path.resolve(repoRoot, target);
  if (fs.existsSync(direct)) return direct;
  const underTopics = path.resolve(repoRoot, "topics", target);
  if (fs.existsSync(underTopics)) return underTopics;
  throw new Error(`Topic directory not found: ${target}`);
}

function checkLocalLinks(markdown, filename, baseDir, errors) {
  const regex = /!?\[[^\]]*\]\(([^)]+)\)/g;
  let m;
  while ((m = regex.exec(markdown)) !== null) {
    const raw = m[1].trim();
    if (!raw || /^(https?:|mailto:|#)/i.test(raw)) continue;
    const rel = raw.split("#")[0];
    if (!rel) continue;
    if (!fs.existsSync(path.resolve(baseDir, rel))) {
      errors.push(`${filename} contains broken local link: ${raw}`);
    }
  }
}

function checkDisallowed(text, filename, errors) {
  for (const p of DISALLOWED_PATTERNS) {
    if (p.regex.test(text)) errors.push(`${filename} contains ${p.label}`);
  }
}

function validateExplainerHtml(expPath, errors) {
  const html = fs.readFileSync(expPath, "utf8");
  if (html.trim().length < 1200) errors.push(`explainer/index.html too short (${html.trim().length} chars; min 1200)`);
  if (/<(?:script|link|img|iframe)\b[^>]*(?:src|href)\s*=\s*["']https?:\/\//i.test(html) || /@import\s+url\(\s*["']?https?:\/\//i.test(html)) {
    errors.push("explainer/index.html must have zero external CDN assets");
  }
  if (!/<(canvas|svg)\b/i.test(html)) errors.push("explainer/index.html must include <canvas> or <svg>");
  if (!/<input\b/i.test(html)) errors.push("explainer/index.html must include editable <input> controls");
  if (!/<input\b[^>]*type=["']range["']/i.test(html)) errors.push("explainer/index.html must include timeline scrubber <input type=\"range\">");
  if (!/(data-preset|data-p)=/i.test(html)) errors.push("explainer/index.html must expose Typical/Worst/Edge presets");
  if (/<main\b[^>]*\bhidden\b/i.test(html)) errors.push("explainer/index.html must not hide content behind <main hidden>");
  if (!/\b(requestAnimationFrame|setInterval)\b/.test(html)) errors.push("explainer/index.html must implement an animation loop");
  if (!/\bplay\b/i.test(html) || !/\bpause\b/i.test(html)) errors.push("explainer/index.html must expose Play and Pause controls");
  if (!/\bpredict/i.test(html)) errors.push("explainer/index.html must include a Predict-Before-Reveal prompt");
  if (!/self-assess|data-assess|fe_self_assess/i.test(html)) errors.push("explainer/index.html must include local self-assessment separate from automated tests");

  const scriptRe = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  let i = 0;
  while ((match = scriptRe.exec(html)) !== null) {
    i += 1;
    try {
      new vm.Script(match[1], { filename: `explainer/index.html#script-${i}` });
    } catch (err) {
      errors.push(`explainer/index.html inline <script> #${i} syntax error: ${err.message}`);
    }
  }
  if (i === 0) errors.push("explainer/index.html missing inline <script>");
  checkDisallowed(html, "explainer/index.html", errors);
}

export function validateTopic(topicDir, { repoRoot = null } = {}) {
  const folder = path.basename(topicDir);
  const errors = [];

  if (!fs.existsSync(topicDir)) {
    return { ok: false, folder, meta: null, errors: [`Directory not found: ${topicDir}`] };
  }

  for (const rel of REQUIRED_FILES) {
    if (!fs.existsSync(path.join(topicDir, rel))) errors.push(`Missing required file: ${rel}`);
  }

  const inferredRoot = repoRoot || path.resolve(topicDir, "../..");
  let curriculum = null;
  if (fs.existsSync(path.join(inferredRoot, "docs", "curriculum.fe.v1.json"))) {
    try { curriculum = loadCurriculum(inferredRoot); } catch {}
  }

  let meta = null;
  const metaPath = path.join(topicDir, "TOPIC_META.json");
  if (fs.existsSync(metaPath)) {
    try {
      meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
      if (!/^FE-\d{2}$/.test(meta.id || "")) errors.push(`TOPIC_META.json invalid "id" (${meta.id})`);
      if (!ALLOWED_PRIORITIES.has(meta.priority)) errors.push(`TOPIC_META.json invalid "priority" (${meta.priority})`);
      if (meta.folder !== folder || meta.slug !== folder) errors.push(`TOPIC_META.json folder/slug must match "${folder}"`);
      if (typeof meta.summary !== "string" || meta.summary.trim().length < 15 || /^TODO/i.test(meta.summary)) {
        errors.push(`TOPIC_META.json "summary" must be >= 15 chars with no TODO`);
      }
      if (curriculum?.topics && meta.id) {
        const expected = curriculum.topics.find((t) => t.id === meta.id);
        if (!expected) {
          errors.push(`TOPIC_META.json id "${meta.id}" not found in docs/curriculum.fe.v1.json`);
        } else {
          for (const k of ["number", "priority", "week", "slug", "title"]) {
            if (meta[k] !== expected[k]) {
              errors.push(`TOPIC_META.json "${k}" (${meta[k]}) does not match frozen curriculum (${expected[k]})`);
            }
          }
        }
      }
    } catch (err) {
      errors.push(`Invalid JSON in TOPIC_META.json: ${err.message}`);
    }
  }

  // README.md checks
  const readmePath = path.join(topicDir, "README.md");
  if (fs.existsSync(readmePath)) {
    const md = fs.readFileSync(readmePath, "utf8");
    if (md.trim().length < 1200) errors.push(`README.md too short (${md.trim().length} chars; min 1200)`);
    for (const s of REQUIRED_README_SECTIONS) {
      if (!s.regex.test(md)) errors.push(`README.md missing ${s.label}`);
    }
    if (!/```mermaid\b/.test(md)) errors.push("README.md must include at least one ```mermaid diagram");
    if (!/<details\b/i.test(md) || !/\bpredict/i.test(md)) errors.push("README.md must include Predict-First <details> experiments");
    checkLocalLinks(md, "README.md", topicDir, errors);
    checkDisallowed(md, "README.md", errors);
  }

  // SVG check
  const svgPath = path.join(topicDir, "assets", "explainer.svg");
  if (fs.existsSync(svgPath)) {
    const svg = fs.readFileSync(svgPath, "utf8");
    if (!/<svg\b/i.test(svg)) errors.push("assets/explainer.svg missing <svg>");
    if (/<script\b/i.test(svg)) errors.push("assets/explainer.svg must NOT contain <script>");
    if (/(?:href|src)\s*=\s*["']https?:\/\//i.test(svg)) errors.push("assets/explainer.svg must not reference external URLs");
    if (!/(@keyframes|<animate\b|<animateTransform\b)/i.test(svg)) errors.push("assets/explainer.svg must be animated via @keyframes or <animate>");
    checkDisallowed(svg, "assets/explainer.svg", errors);
  }

  // Explainer HTML check
  const expPath = path.join(topicDir, "explainer", "index.html");
  if (fs.existsSync(expPath)) validateExplainerHtml(expPath, errors);

  // DECISION_LOG.md check
  const decPath = path.join(topicDir, "DECISION_LOG.md");
  if (fs.existsSync(decPath)) {
    const dec = fs.readFileSync(decPath, "utf8");
    if (dec.trim().length < 250) errors.push("DECISION_LOG.md too short (min 250 chars)");
    if (!/<details\b/i.test(dec)) errors.push("DECISION_LOG.md must include collapsible progressive hints (<details>)");
    checkLocalLinks(dec, "DECISION_LOG.md", topicDir, errors);
    checkDisallowed(dec, "DECISION_LOG.md", errors);
  }

  // Paired Angular & React export contracts for auto-route mounting
  const ngStarter = path.join(topicDir, "angular", "lab.component.ts");
  if (fs.existsSync(ngStarter)) {
    const txt = fs.readFileSync(ngStarter, "utf8");
    if (!/export\s+class\s+LabComponent\b/.test(txt)) {
      errors.push("angular/lab.component.ts must export class LabComponent for auto-route mounting");
    }
    checkDisallowed(txt, "angular/lab.component.ts", errors);
  }

  const rcStarter = path.join(topicDir, "react", "LabPage.tsx");
  if (fs.existsSync(rcStarter)) {
    const txt = fs.readFileSync(rcStarter, "utf8");
    if (!/export\s+default\s+(?:function|class|const)\b/.test(txt) && !/export\s+default\s+LabPage\b/.test(txt)) {
      errors.push("react/LabPage.tsx must have a default export for React.lazy auto-route mounting");
    }
    checkDisallowed(txt, "react/LabPage.tsx", errors);
  }

  const e2ePath = path.join(topicDir, "e2e", "contract.spec.ts");
  if (fs.existsSync(e2ePath)) {
    const txt = fs.readFileSync(e2ePath, "utf8");
    if (!txt.includes(`/topics/${folder}`)) {
      errors.push(`e2e/contract.spec.ts must navigate to "/topics/${folder}"`);
    }
    checkDisallowed(txt, "e2e/contract.spec.ts", errors);
  }

  return { ok: errors.length === 0, folder, meta, errors };
}

function main() {
  const { positional, flags } = parseCliArgs(process.argv.slice(2));
  if (flags.help) {
    console.log("Usage: node scripts/validate-topic.mjs <topics/01-... | --all>");
    process.exit(0);
  }
  const repoRoot = typeof flags.repo === "string" ? getRepoRoot(flags.repo) : getRepoRoot();
  let targets = [];
  if (flags.all) {
    const dirs = listTopicDirs(repoRoot);
    if (dirs.length === 0) {
      console.log("No topics published under topics/ yet. Nothing to validate.");
      process.exit(0);
    }
    targets = dirs.map((d) => d.dir);
  } else {
    if (positional.length === 0) { console.error("Specify a topic directory or --all"); process.exit(1); }
    targets = positional.map((p) => resolveTopicPath(p, repoRoot));
  }

  let failed = false;
  for (const dir of targets) {
    const res = validateTopic(dir, { repoRoot });
    if (res.ok) {
      console.log(`PASS  topics/${res.folder} [${res.meta.id} · ${res.meta.priority} · Angular + React + E2E]`);
    } else {
      failed = true;
      console.error(`FAIL  topics/${res.folder}`);
      for (const e of res.errors) console.error(`  - ${e}`);
    }
  }
  process.exit(failed ? 1 : 0);
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) main();
