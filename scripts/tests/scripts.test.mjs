import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getRepoRoot } from "../lib/utils.mjs";
import { validateRepo } from "../validate-repo.mjs";
import { normalizeTopicId, resolveTopicEntry, scaffoldTopic } from "../next-topic.mjs";
import { validateTopic } from "../validate-topic.mjs";
import { updatePortal } from "../update-portal.mjs";

const REPO_ROOT = getRepoRoot();

function makeTempRepo() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "senior-fe-test-"));
  fs.cpSync(path.join(REPO_ROOT, "docs"), path.join(tmp, "docs"), { recursive: true });
  fs.cpSync(path.join(REPO_ROOT, "templates"), path.join(tmp, "templates"), { recursive: true });
  fs.copyFileSync(path.join(REPO_ROOT, "README.md"), path.join(tmp, "README.md"));
  fs.mkdirSync(path.join(tmp, "topics"), { recursive: true });
  fs.mkdirSync(path.join(tmp, "apps", "angular-app", "src", "app"), { recursive: true });
  fs.mkdirSync(path.join(tmp, "apps", "react-app", "src"), { recursive: true });
  return tmp;
}

function finalizeFixture(topicDir, entry) {
  const metaPath = path.join(topicDir, "TOPIC_META.json");
  const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
  meta.summary = `Paired Angular and React studio lab for ${entry.title} against the shared NestJS API.`;
  fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2) + "\n");

  for (const rel of ["README.md", "DECISION_LOG.md"]) {
    const p = path.join(topicDir, rel);
    const txt = fs.readFileSync(p, "utf8").replace(/TODO:\s*Replace with[^\n]*/gi, "Concrete verified dual-framework explanation grounded in NestJS and Playwright tests.");
    fs.writeFileSync(p, txt);
  }
}

test("validateRepo verifies frozen 16-topic FE curriculum, workbench, isolated fe-* skills, and all 10 templates", () => {
  const res = validateRepo(REPO_ROOT);
  assert.equal(res.ok, true, res.errors.join("\n"));
  assert.equal(res.priorityCounts.P0, 10);
  assert.equal(res.priorityCounts.P1, 5);
  assert.equal(res.priorityCounts.P2, 1);
});

test("normalizeTopicId handles 01, 1, FE-06, Topic 15 and --next skips published topics", (t) => {
  assert.equal(normalizeTopicId("01"), "FE-01");
  assert.equal(normalizeTopicId("1"), "FE-01");
  assert.equal(normalizeTopicId("FE-06"), "FE-06");
  assert.equal(normalizeTopicId("Topic 15"), "FE-15");
  assert.equal(normalizeTopicId("FE-17"), null);

  const tmp = makeTempRepo();
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  assert.equal(resolveTopicEntry("--next", tmp).id, "FE-01");
  scaffoldTopic(resolveTopicEntry("FE-01", tmp), tmp);
  assert.equal(resolveTopicEntry("--next", tmp).id, "FE-02");
});

test("Pilot FE-06 (Latest Filter Wins) & FE-15 (AI-Native): uniform topics/<NN-slug>/ scaffold, validation, and auto-route generation", (t) => {
  const tmp = makeTempRepo();
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const t06 = resolveTopicEntry("FE-06", tmp);
  const { topicDir: d06 } = scaffoldTopic(t06, tmp);

  // Unfinished scaffold with TODOs must fail validation
  assert.equal(validateTopic(d06, { repoRoot: tmp }).ok, false);

  finalizeFixture(d06, t06);
  const ok06 = validateTopic(d06, { repoRoot: tmp });
  assert.equal(ok06.ok, true, ok06.errors.join("\n"));

  // Scaffold a second topic (FE-15) and confirm auto-route sync mounts BOTH cleanly without conflict
  const t15 = resolveTopicEntry("FE-15", tmp);
  const { topicDir: d15 } = scaffoldTopic(t15, tmp);
  finalizeFixture(d15, t15);
  assert.equal(validateTopic(d15, { repoRoot: tmp }).ok, true);

  updatePortal({ repoRoot: tmp });
  const ngRoutes = fs.readFileSync(path.join(tmp, "apps/angular-app/src/app/topic-routes.generated.ts"), "utf8");
  const rcRoutes = fs.readFileSync(path.join(tmp, "apps/react-app/src/topic-routes.generated.tsx"), "utf8");
  assert.ok(ngRoutes.includes("@topics/06-http-server-state-cancellation/angular/lab.component"));
  assert.ok(ngRoutes.includes("@topics/15-realtime-ai-native-frontend/angular/lab.component"));
  assert.ok(rcRoutes.includes("@topics/06-http-server-state-cancellation/react/LabPage"));
  assert.ok(rcRoutes.includes("@topics/15-realtime-ai-native-frontend/react/LabPage"));

  // Rejects missing LabComponent export, broken HTML script, or curriculum parity drift
  const ngPath = path.join(d06, "angular", "lab.component.ts");
  const origNg = fs.readFileSync(ngPath, "utf8");
  fs.writeFileSync(ngPath, origNg.replace("export class LabComponent", "export class WrongName"));
  assert.equal(validateTopic(d06, { repoRoot: tmp }).ok, false);
  fs.writeFileSync(ngPath, origNg);

  const expPath = path.join(d06, "explainer", "index.html");
  const origHtml = fs.readFileSync(expPath, "utf8");
  fs.writeFileSync(expPath, origHtml.replace("runInput();", "runInput(;;;"));
  assert.equal(validateTopic(d06, { repoRoot: tmp }).ok, false);
  fs.writeFileSync(expPath, origHtml);
});
