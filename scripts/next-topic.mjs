#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  getRepoRoot,
  getTopicsRoot,
  listPublishedTopics,
  loadCurriculum,
  parseCliArgs,
  todayIsoDate,
} from "./lib/utils.mjs";

export function normalizeTopicId(raw) {
  if (!raw) return null;
  const cleaned = String(raw)
    .trim()
    .toUpperCase()
    .replace(/^(TOPIC|FE)[-\s]*/i, "");
  const m = cleaned.match(/^(\d{1,2})$/);
  if (!m) return null;
  const num = Number(m[1]);
  if (num < 1 || num > 16) return null;
  return `FE-${String(num).padStart(2, "0")}`;
}

export function resolveTopicEntry(specifier, repoRoot = getRepoRoot()) {
  const curriculum = loadCurriculum(repoRoot);
  if (specifier === "--next" || specifier === "next") {
    const built = new Set(listPublishedTopics(repoRoot).map((t) => t.meta.id));
    const next = curriculum.topics.find((t) => !built.has(t.id));
    if (!next) throw new Error("All 16 Senior FE topics are already published!");
    return next;
  }
  const id = normalizeTopicId(specifier);
  if (!id) throw new Error(`Invalid topic specifier "${specifier}". Use 01..16, FE-01..FE-16, or --next.`);
  const entry = curriculum.topics.find((t) => t.id === id);
  if (!entry) throw new Error(`Topic ${id} not found in docs/curriculum.fe.v1.json`);
  return entry;
}

function renderTemplate(raw, vars) {
  let out = raw;
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll(`{{${k}}}`, String(v ?? ""));
  }
  return out;
}

function splitList(str) {
  return String(str || "")
    .split(/;/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function scaffoldTopic(entry, repoRoot = getRepoRoot()) {
  const topicDir = path.join(getTopicsRoot(repoRoot), entry.slug);
  if (fs.existsSync(topicDir)) {
    throw new Error(`Topic directory already exists: topics/${entry.slug}`);
  }

  for (const sub of [
    "assets",
    "explainer",
    "angular/reference",
    "react/reference",
    "e2e",
  ]) {
    fs.mkdirSync(path.join(topicDir, sub), { recursive: true });
  }

  const vars = {
    ID: entry.id,
    NUMBER: String(entry.number).padStart(2, "0"),
    PRIORITY: entry.priority,
    WEEK: entry.week,
    SLUG: entry.slug,
    TITLE: entry.title,
    QUESTION: entry.question,
    SHARED_FOUNDATION: entry.sharedFoundation,
    ANGULAR_DEPTH: entry.angularDepth,
    REACT_DEPTH: entry.reactDepth,
    PROOF_OF_DEPTH: entry.proofOfDepth,
    SIMULATION_SPEC: entry.simulationSpec,
    LAB_SPEC: entry.labSpec,
  };

  const meta = {
    id: entry.id,
    number: entry.number,
    priority: entry.priority,
    week: entry.week,
    slug: entry.slug,
    folder: entry.slug,
    date: todayIsoDate(),
    title: entry.title,
    summary: `TODO: Replace with 1-sentence dual-framework summary for ${entry.id}: ${entry.title}`,
    sharedFoundation: splitList(entry.sharedFoundation),
    angularFocus: splitList(entry.angularDepth),
    reactFocus: splitList(entry.reactDepth),
    proofOfDepth: entry.proofOfDepth,
    hasInteractiveExplainer: true,
    entryPoints: {
      readme: "README.md",
      explainer: "explainer/index.html",
      svg: "assets/explainer.svg",
      angularStarter: "angular/lab.component.ts",
      angularTest: "angular/lab.spec.ts",
      angularReference: "angular/reference/lab.component.ts",
      reactStarter: "react/LabPage.tsx",
      reactTest: "react/LabPage.test.tsx",
      reactReference: "react/reference/LabPage.tsx",
      e2eContract: "e2e/contract.spec.ts",
      decisionLog: "DECISION_LOG.md",
    },
  };
  fs.writeFileSync(path.join(topicDir, "TOPIC_META.json"), JSON.stringify(meta, null, 2) + "\n");

  const tplDir = path.join(repoRoot, "templates");
  const writeTpl = (tplName, destRel) => {
    const raw = fs.readFileSync(path.join(tplDir, tplName), "utf8");
    fs.writeFileSync(path.join(topicDir, destRel), renderTemplate(raw, vars));
  };

  writeTpl("README.template.md", "README.md");
  writeTpl("explainer.template.svg", path.join("assets", "explainer.svg"));
  writeTpl("explainer.template.html", path.join("explainer", "index.html"));
  writeTpl("DECISION_LOG.template.md", "DECISION_LOG.md");
  writeTpl("angular-lab.component.template.ts", path.join("angular", "lab.component.ts"));
  writeTpl("angular-lab.spec.template.ts", path.join("angular", "lab.spec.ts"));
  writeTpl("angular-lab.component.template.ts", path.join("angular", "reference", "lab.component.ts"));
  writeTpl("react-lab.page.template.tsx", path.join("react", "LabPage.tsx"));
  writeTpl("react-lab.test.template.tsx", path.join("react", "LabPage.test.tsx"));
  writeTpl("react-lab.page.template.tsx", path.join("react", "reference", "LabPage.tsx"));
  writeTpl("e2e-contract.spec.template.ts", path.join("e2e", "contract.spec.ts"));

  return { topicDir, relPath: `topics/${entry.slug}`, entry };
}

function main() {
  const { positional, flags } = parseCliArgs(process.argv.slice(2));
  if (flags.help || (!flags.next && positional.length === 0)) {
    console.log("Usage: node scripts/next-topic.mjs <01|FE-01|--next> [--scaffold]");
    process.exit(flags.help ? 0 : 1);
  }
  const repoRoot = typeof flags.repo === "string" ? getRepoRoot(flags.repo) : getRepoRoot();
  const target = flags.next ? "--next" : positional[0];
  const entry = resolveTopicEntry(target, repoRoot);
  if (flags.scaffold) {
    const res = scaffoldTopic(entry, repoRoot);
    console.log(`Scaffolded ${res.relPath} (${entry.id} · ${entry.priority} · Week ${entry.week})`);
  } else {
    console.log(JSON.stringify(entry, null, 2));
  }
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) main();
