#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getRepoRoot, listPublishedTopics, loadCurriculum, parseCliArgs } from "./lib/utils.mjs";
import { syncRoutes } from "./sync-routes.mjs";

const STATS_START = "<!-- FE_STATS_START -->";
const STATS_END = "<!-- FE_STATS_END -->";
const INDEX_START = "<!-- FE_INDEX_START -->";
const INDEX_END = "<!-- FE_INDEX_END -->";
const PAGES_BASE = "https://vignesh-thangaraj.github.io/senior-fe-studio";
const GH_BASE = "https://github.com/vignesh-thangaraj/senior-fe-studio";

function escapePipe(str) {
  return String(str ?? "").replaceAll("|", "\\|");
}

function replaceBlock(content, startMarker, endMarker, replacement) {
  const startIdx = content.indexOf(startMarker);
  const endIdx = content.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(`Missing markers in README.md: ${startMarker} ... ${endMarker}`);
  }
  return `${content.slice(0, startIdx + startMarker.length)}\n${replacement}\n${content.slice(endIdx)}`;
}

export function renderReadmeSections(published) {
  const p0 = published.filter((t) => t.meta.priority === "P0").length;
  const p1 = published.filter((t) => t.meta.priority === "P1").length;
  const p2 = published.filter((t) => t.meta.priority === "P2").length;

  if (published.length === 0) {
    return {
      stats: "**Published Topics:** 0 / 16 · **P0 Core:** 0 / 10 · **P1 Production & AI:** 0 / 5 · **P2 Capstone:** 0 / 1 · **Last Updated:** _Ready to launch `01-js-ts-runtime-event-loop`_",
      table: [
        "| # | Priority | Topic | Live Explainer | Studio Links |",
        "| :---: | :---: | :--- | :---: | :--- |",
        '| — | — | _No topics published yet. Message **Senior FE Studio** bot with `"Build FE-01"` to start!_ | — | — |',
      ].join("\n"),
    };
  }

  const latest = published.map((t) => t.meta.date).filter(Boolean).sort().at(-1) ?? "—";
  const stats = `**Published Topics:** ${published.length} / 16 · **P0 Core:** ${p0} / 10 · **P1 Production & AI:** ${p1} / 5 · **P2 Capstone:** ${p2} / 1 · **Last Updated:** ${latest}`;

  const rows = [
    "| # | Priority | Topic | Live Explainer | Studio Links |",
    "| :---: | :---: | :--- | :---: | :--- |",
  ];
  for (const { folder, meta } of published) {
    const links = [
      `[Guide](topics/${folder}/README.md)`,
      `[Angular](topics/${folder}/angular/)`,
      `[React](topics/${folder}/react/)`,
      `[E2E](topics/${folder}/e2e/contract.spec.ts)`,
      `[Decisions](topics/${folder}/DECISION_LOG.md)`,
    ].join(" · ");
    rows.push(
      `| **${escapePipe(meta.id)}** | \`${escapePipe(meta.priority)}\` | ${escapePipe(meta.title)} | [▶ Play Visualizer](${PAGES_BASE}/topics/${folder}/explainer/) | ${links} |`,
    );
  }
  return { stats, table: rows.join("\n") };
}

export function renderPortalHtml(curriculum, published) {
  const pubMap = {};
  for (const { folder, meta } of published) {
    pubMap[meta.id] = {
      folder,
      date: meta.date,
      explainerUrl: `topics/${folder}/explainer/index.html`,
      guideUrl: `${GH_BASE}/tree/main/topics/${folder}`,
      angularUrl: `${GH_BASE}/tree/main/topics/${folder}/angular`,
      reactUrl: `${GH_BASE}/tree/main/topics/${folder}/react`,
      e2eUrl: `${GH_BASE}/blob/main/topics/${folder}/e2e/contract.spec.ts`,
      decisionUrl: `${GH_BASE}/blob/main/topics/${folder}/DECISION_LOG.md`,
    };
  }

  const compact = curriculum.topics.map((t) => ({
    id: t.id, n: t.number, p: t.priority, w: t.week, slug: t.slug,
    title: t.title, q: t.question, ng: t.angularDepth, rc: t.reactDepth,
    proof: t.proofOfDepth, pub: pubMap[t.id] || null,
  }));
  const payload = JSON.stringify(compact).replaceAll("</script>", "<\\/script>");

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Senior FE Studio · Angular + React Portal (16 Topics)</title>
  <style>
    :root[data-theme="dark"] {
      --bg: #0c0f16; --card: #151a25; --card-alt: #1b2230; --border: #283145;
      --fg: #edf1f8; --muted: #9aa5bc; --primary: #4f8cff; --success: #22c55e; --warning: #f59e0b;
    }
    :root[data-theme="light"] {
      --bg: #f5f7fb; --card: #ffffff; --card-alt: #eef2f8; --border: #d7dfec;
      --fg: #121725; --muted: #556078; --primary: #2563eb; --success: #16a34a; --warning: #d97706;
    }
    * { box-sizing: border-box; }
    body { margin: 0; font: 14px/1.5 system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--fg); }
    a { color: var(--primary); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1120px; margin: 0 auto; padding: 20px 16px 56px; display: grid; gap: 16px; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 18px; display: grid; gap: 12px; }
    .row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
    .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
    .kpi { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 14px; }
    .kpi-val { font-size: 24px; font-weight: 800; margin: 4px 0 2px; }
    .muted { color: var(--muted); font-size: 12px; }
    .badge { font-size: 12px; font-weight: 600; padding: 3px 9px; border-radius: 999px; border: 1px solid var(--border); display: inline-block; }
    .badge-live { color: var(--success); border-color: var(--success); }
    .badge-p0 { color: var(--primary); border-color: var(--primary); }
    .badge-p1 { color: var(--warning); border-color: var(--warning); }
    select, input[type="search"], button {
      font: inherit; font-size: 12px; padding: 7px 10px; border-radius: 8px;
      border: 1px solid var(--border); background: var(--bg); color: var(--fg); cursor: pointer;
    }
    .topic-card { background: var(--card-alt); border: 1px solid var(--border); border-radius: 12px; padding: 14px; display: grid; gap: 8px; }
    .topic-card.published { border-left: 4px solid var(--success); }
    .grid2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 8px; }
    .box { background: var(--bg); border: 1px solid var(--border); border-radius: 8px; padding: 8px 10px; font-size: 12px; }
    .links { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; font-size: 12px; font-weight: 600; }
  </style>
</head>
<body>
  <main class="wrap">
    <header class="card row">
      <div>
        <span class="badge badge-live">SENIOR FE STUDIO · ANGULAR + REACT (v1.0)</span>
        <h1 style="margin:6px 0 4px; font-size:22px;">Angular + React Dual-Framework Interview Workbench</h1>
        <p class="muted" style="margin:0;">16 uniform topics under <code>topics/&lt;NN-topicname&gt;/</code> sharing 1 NestJS Chaos API, 1 TS+Zod contract, and 1 Playwright E2E suite.</p>
      </div>
      <div class="row">
        <button id="btn-theme" type="button">Light / Dark</button>
        <button id="btn-export" type="button">Export Progress</button>
        <a class="badge badge-p0" href="${GH_BASE}" target="_blank" rel="noreferrer">GitHub Repo</a>
      </div>
    </header>

    <section class="kpis">
      <div class="kpi"><div class="muted">Published Topics</div><div id="k-pub" class="kpi-val">0 / 16</div><div class="muted">Synced via publish-topic.mjs</div></div>
      <div class="kpi"><div class="muted">Angular Fixed (Self-Tracked)</div><div id="k-ng" class="kpi-val" style="color:var(--warning);">0 / 16</div><div class="muted">Separate from Vitest/Playwright</div></div>
      <div class="kpi"><div class="muted">React Fixed (Self-Tracked)</div><div id="k-rc" class="kpi-val" style="color:var(--primary);">0 / 16</div><div class="muted">Separate from RTL/Playwright</div></div>
      <div class="kpi"><div class="muted">Proof of Depth Complete</div><div id="k-done" class="kpi-val" style="color:var(--success);">0 / 16</div><div class="muted">Failure -> Fix -> E2E -> Defense</div></div>
    </section>

    <section class="card">
      <div class="row">
        <h2 style="margin:0; font-size:16px;">16-Topic Dual-Framework Syllabus</h2>
        <div class="row">
          <select id="f-pri">
            <option value="all">All Priorities</option>
            <option value="P0">P0 Core (10)</option>
            <option value="P1">P1 Production &amp; AI (5)</option>
            <option value="P2">P2 Capstone (1)</option>
          </select>
          <select id="f-week">
            <option value="all">All Weeks</option>
            <option value="1">Week 1</option>
            <option value="2">Week 2</option>
            <option value="3">Week 3</option>
            <option value="4">Week 4</option>
          </select>
          <input id="f-search" type="search" placeholder="Search Signals, TanStack, 401, SSE..." />
        </div>
      </div>
      <div id="list" style="display:grid; gap:10px;"></div>
    </section>
  </main>

  <script>
    const TOPICS = ${payload};
    const KEY = "senior_fe_studio_portal_v1";
    let st = (() => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } })();
    st.ng = st.ng || {}; st.rc = st.rc || {}; st.def = st.def || {};
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
    const esc = (s) => String(s || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");

    function render() {
      document.getElementById("k-pub").textContent = TOPICS.filter(t => t.pub).length + " / 16";
      document.getElementById("k-ng").textContent = TOPICS.filter(t => st.ng[t.id]).length + " / 16";
      document.getElementById("k-rc").textContent = TOPICS.filter(t => st.rc[t.id]).length + " / 16";
      document.getElementById("k-done").textContent = TOPICS.filter(t => st.ng[t.id] && st.rc[t.id] && st.def[t.id]).length + " / 16";

      const fp = document.getElementById("f-pri").value;
      const fw = document.getElementById("f-week").value;
      const q = document.getElementById("f-search").value.trim().toLowerCase();

      const items = TOPICS.filter(t => {
        if (fp !== "all" && t.p !== fp) return false;
        if (fw !== "all" && String(t.w) !== fw) return false;
        if (q && !(t.id + " " + t.title + " " + t.ng + " " + t.rc + " " + t.proof).toLowerCase().includes(q)) return false;
        return true;
      });

      const el = document.getElementById("list");
      el.innerHTML = items.map(t => {
        const links = t.pub
          ? '<a class="badge badge-live" href="' + t.pub.explainerUrl + '">▶ Play Visualizer</a>' +
            '<a href="' + t.pub.guideUrl + '" target="_blank" rel="noreferrer">Guide</a>' +
            '<a href="' + t.pub.angularUrl + '" target="_blank" rel="noreferrer">Angular</a>' +
            '<a href="' + t.pub.reactUrl + '" target="_blank" rel="noreferrer">React</a>' +
            '<a href="' + t.pub.e2eUrl + '" target="_blank" rel="noreferrer">Playwright E2E</a>' +
            '<a href="' + t.pub.decisionUrl + '" target="_blank" rel="noreferrer">Decision Log</a>'
          : '<span class="muted">Upcoming — message Senior FE Studio bot: "Build ' + t.id + '"</span>';
        return '<article class="topic-card ' + (t.pub ? 'published' : '') + '">' +
          '<div class="row">' +
            '<div class="row" style="gap:8px;"><strong>' + t.id + '</strong><span class="badge ' + (t.p === 'P0' ? 'badge-p0' : 'badge-p1') + '">' + t.p + '</span><span class="muted">Week ' + t.w + ' · <code>topics/' + esc(t.slug) + '</code></span></div>' +
            '<div class="row" style="gap:10px;font-size:12px;">' +
              '<label><input type="checkbox" data-k="ng" data-id="' + t.id + '" ' + (st.ng[t.id] ? 'checked' : '') + ' /> Angular</label>' +
              '<label><input type="checkbox" data-k="rc" data-id="' + t.id + '" ' + (st.rc[t.id] ? 'checked' : '') + ' /> React</label>' +
              '<label><input type="checkbox" data-k="def" data-id="' + t.id + '" ' + (st.def[t.id] ? 'checked' : '') + ' /> Defended</label>' +
            '</div>' +
          '</div>' +
          '<div style="font-weight:700;font-size:15px;">' + esc(t.title) + '</div>' +
          '<div class="grid2"><div class="box"><strong>Angular:</strong> ' + esc(t.ng) + '</div><div class="box"><strong>React:</strong> ' + esc(t.rc) + '</div></div>' +
          '<div class="muted"><strong>Proof of Depth:</strong> ' + esc(t.proof) + '</div>' +
          '<div class="links">' + links + '</div></article>';
      }).join("");

      el.querySelectorAll("input[type=checkbox]").forEach(cb => {
        cb.onchange = () => { st[cb.dataset.k][cb.dataset.id] = cb.checked; save(); render(); };
      });
    }

    document.getElementById("btn-theme").onclick = () => { document.documentElement.dataset.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; };
    document.getElementById("btn-export").onclick = () => {
      const blob = new Blob([JSON.stringify(st, null, 2)], { type: "application/json" });
      const u = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = u; a.download = "senior-fe-studio-progress.json"; a.click(); URL.revokeObjectURL(u);
    };
    ["f-pri","f-week"].forEach(id => document.getElementById(id).onchange = render);
    document.getElementById("f-search").oninput = render;
    render();
  </script>
</body>
</html>
`;
}

export function updatePortal({ repoRoot = getRepoRoot(), checkOnly = false } = {}) {
  const curriculum = loadCurriculum(repoRoot);
  const published = listPublishedTopics(repoRoot);
  const readmePath = path.join(repoRoot, "README.md");
  const indexPath = path.join(repoRoot, "index.html");

  const { stats, table } = renderReadmeSections(published);
  const origReadme = fs.readFileSync(readmePath, "utf8");
  let nextReadme = replaceBlock(origReadme, STATS_START, STATS_END, stats);
  nextReadme = replaceBlock(nextReadme, INDEX_START, INDEX_END, table);

  const nextIndex = renderPortalHtml(curriculum, published);
  const origIndex = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, "utf8") : "";

  const routeRes = syncRoutes({ repoRoot, checkOnly });
  const portalChanged = nextReadme !== origReadme || nextIndex !== origIndex;
  const changed = portalChanged || routeRes.changed;

  if (portalChanged && !checkOnly) {
    fs.writeFileSync(readmePath, nextReadme, "utf8");
    fs.writeFileSync(indexPath, nextIndex, "utf8");
  }
  return { changed, publishedCount: published.length, readmePath, indexPath, routeRes };
}

function main() {
  const { flags } = parseCliArgs(process.argv.slice(2));
  const repoRoot = typeof flags.repo === "string" ? getRepoRoot(flags.repo) : getRepoRoot();
  const checkOnly = Boolean(flags.check);
  const res = updatePortal({ repoRoot, checkOnly });
  if (checkOnly && res.changed) {
    console.error("README.md, index.html portal, or Angular/React routes are out of date. Run: npm run portal");
    process.exit(1);
  }
  console.log(
    res.changed
      ? `Updated README.md, GitHub Pages portal, and Angular/React auto-routes (${res.publishedCount}/16 topics).`
      : `Portal, README.md, and Angular/React routes are up to date (${res.publishedCount}/16 topics).`,
  );
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) main();
