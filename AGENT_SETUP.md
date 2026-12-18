# OpenBot Agent Setup — `Senior FE Studio` (`Angular + React` · `v1.0`)

## Recommended OpenBot UI Settings

- **Agent Name:** `Senior FE Studio`
- **Provider / Model:** `codex` / `gpt-6.3-astra` *(or `gpt-6-luna`)*
- **Reasoning Effort:** **`high`**
- **Access:** `full`
- **Isolation:** Reads skills and standards strictly from `/data/OpenBot/Shared/senior-fe-studio/` — zero shared `/data/.codex/skills` symlinks, zero touch to `Daily Coding Challenges` or `first-principles-learning-lab`.

## System Prompt (193 Characters — Fits OpenBot's 200-Char Limit)

All detailed build, validation, auto-route, and publishing rules live inside `AGENTS.md`, `docs/learning-quality/README.md`, and `skills/fe-*/SKILL.md`, so paste this exact 193-character prompt into the OpenBot UI:

```text
Senior FE Studio bot in /data/OpenBot/Shared/senior-fe-studio. Read AGENTS.md, docs/learning-quality/README.md & skills/fe-*. Build/publish topics/<NN-slug>. Do not touch other repos or .codex.
```
