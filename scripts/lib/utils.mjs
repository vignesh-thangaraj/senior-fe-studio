import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ALLOWED_PRIORITIES = new Set(["P0", "P1", "P2"]);

export function getRepoRoot(customRepo) {
  if (customRepo) return path.resolve(customRepo);
  return path.resolve(__dirname, "../..");
}

export function todayIsoDate(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function loadCurriculum(repoRoot = getRepoRoot()) {
  const filePath = path.join(repoRoot, "docs", "curriculum.fe.v1.json");
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

export function getTopicsRoot(repoRoot = getRepoRoot()) {
  return path.join(repoRoot, "topics");
}

export function listTopicDirs(repoRoot = getRepoRoot()) {
  const root = getTopicsRoot(repoRoot);
  if (!fs.existsSync(root)) return [];
  return fs
    .readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .map((entry) => ({ folder: entry.name, dir: path.join(root, entry.name) }))
    .sort((a, b) => a.folder.localeCompare(b.folder));
}

export function listPublishedTopics(repoRoot = getRepoRoot()) {
  const dirs = listTopicDirs(repoRoot);
  const items = [];
  for (const { folder, dir } of dirs) {
    const metaPath = path.join(dir, "TOPIC_META.json");
    if (!fs.existsSync(metaPath)) continue;
    const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
    items.push({ folder, dir, meta });
  }
  items.sort((a, b) => (a.meta?.number ?? 0) - (b.meta?.number ?? 0));
  return items;
}

export function parseGithubRepoUrl(remoteUrl) {
  if (!remoteUrl) return null;
  const trimmed = remoteUrl.trim();
  const sshMatch = trimmed.match(/^git@github\.com:([^/]+)\/(.+?)(?:\.git)?$/);
  if (sshMatch) return `https://github.com/${sshMatch[1]}/${sshMatch[2]}`;
  const httpsMatch = trimmed.match(/^https?:\/\/github\.com\/([^/]+)\/(.+?)(?:\.git)?$/);
  if (httpsMatch) return `https://github.com/${httpsMatch[1]}/${httpsMatch[2]}`;
  return null;
}

export function parseGithubPagesUrl(remoteUrl) {
  const gh = parseGithubRepoUrl(remoteUrl);
  if (!gh) return null;
  const m = gh.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)$/);
  if (!m) return null;
  return `https://${m[1]}.github.io/${m[2]}`;
}

export function runCommand(cmd, args, options = {}) {
  const { cwd, timeoutMs = 60_000, env } = options;
  const childEnv = { ...(env ?? process.env) };
  delete childEnv.NODE_TEST_CONTEXT;
  const res = spawnSync(cmd, args, {
    cwd,
    env: childEnv,
    encoding: "utf8",
    timeout: timeoutMs,
    maxBuffer: 10 * 1024 * 1024,
  });
  return {
    status: res.status,
    stdout: res.stdout ?? "",
    stderr: res.stderr ?? "",
    timedOut: Boolean(res.error && res.error.code === "ETIMEDOUT"),
    error: res.error ?? null,
  };
}

export function parseCliArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const eqIdx = token.indexOf("=");
      if (eqIdx !== -1) {
        flags[token.slice(2, eqIdx)] = token.slice(eqIdx + 1);
      } else {
        const key = token.slice(2);
        const next = argv[i + 1];
        if (next && !next.startsWith("--") && !["scaffold", "next", "all", "check", "help", "no-push"].includes(key)) {
          flags[key] = next;
          i += 1;
        } else {
          flags[key] = true;
        }
      }
    } else {
      positional.push(token);
    }
  }
  return { positional, flags };
}
