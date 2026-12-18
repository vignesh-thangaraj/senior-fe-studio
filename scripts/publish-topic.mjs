#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  getRepoRoot,
  parseCliArgs,
  parseGithubPagesUrl,
  parseGithubRepoUrl,
  runCommand,
} from "./lib/utils.mjs";
import { resolveTopicPath, validateTopic } from "./validate-topic.mjs";
import { updatePortal } from "./update-portal.mjs";

function main() {
  const { positional, flags } = parseCliArgs(process.argv.slice(2));
  if (flags.help || positional.length === 0) {
    console.log("Usage: node scripts/publish-topic.mjs <topics/01-slug> [--no-push]");
    process.exit(flags.help ? 0 : 1);
  }

  const repoRoot = typeof flags.repo === "string" ? getRepoRoot(flags.repo) : getRepoRoot();
  const topicDir = resolveTopicPath(positional[0], repoRoot);
  const res = validateTopic(topicDir, { repoRoot });
  if (!res.ok) {
    console.error(`Validation FAILED for topics/${res.folder}:`);
    for (const err of res.errors) console.error(`  - ${err}`);
    process.exit(1);
  }
  console.log(`PASS  topics/${res.folder} [${res.meta.id} · ${res.meta.priority} · Week ${res.meta.week}]`);

  updatePortal({ repoRoot });
  console.log("Synced Angular & React topic routes, README.md index, and GitHub Pages index.html.");

  const relTopic = path.relative(repoRoot, topicDir);
  const addFiles = [
    relTopic,
    "README.md",
    "index.html",
    "apps/angular-app/src/app/topic-routes.generated.ts",
    "apps/react-app/src/topic-routes.generated.tsx",
  ];
  const addRes = runCommand("git", ["add", ...addFiles], { cwd: repoRoot });
  if (addRes.status !== 0) { console.error(`git add failed: ${addRes.stderr}`); process.exit(1); }

  const commitMsg = `feat(${res.meta.id}): build ${res.meta.title} (Angular + React paired lab)`;
  const commitRes = runCommand("git", ["commit", "-m", commitMsg], { cwd: repoRoot });
  if (commitRes.status !== 0) { console.error(`git commit failed: ${commitRes.stderr || commitRes.stdout}`); process.exit(1); }
  console.log(`Committed: ${commitMsg}`);

  if (!flags["no-push"]) {
    const pushRes = runCommand("git", ["push", "origin", "main"], { cwd: repoRoot });
    if (pushRes.status !== 0) { console.error(`git push failed: ${pushRes.stderr || pushRes.stdout}`); process.exit(1); }
    console.log("Pushed cleanly to origin main.");
  }

  const remoteRes = runCommand("git", ["remote", "get-url", "origin"], { cwd: repoRoot });
  const ghUrl = parseGithubRepoUrl(remoteRes.stdout);
  const pagesUrl = parseGithubPagesUrl(remoteRes.stdout);
  if (ghUrl) {
    console.log(`Topic Guide (README): ${ghUrl}/tree/main/${relTopic}`);
    console.log(`Decision Log:         ${ghUrl}/blob/main/${relTopic}/DECISION_LOG.md`);
  }
  if (pagesUrl) {
    console.log(`Live Visualizer:      ${pagesUrl}/${relTopic}/explainer/`);
    console.log(`16-Topic FE Portal:   ${pagesUrl}/`);
  }
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) main();
