---
name: fe-curriculum-manager
description: Validate and maintain the frozen 16-topic Senior Frontend curriculum (docs/curriculum.fe.v1.json), learning-quality standard, auto-generated Angular/React route registries, and isolated fe-* OpenBot skills inside senior-fe-studio.
example-prompt: "Validate docs/curriculum.fe.v1.json, all fe-* skills, and topic templates in senior-fe-studio"
---

# Senior FE Curriculum & Skill Manager

Use this skill whenever validating or maintaining `docs/curriculum.fe.v1.json`, `docs/learning-quality/README.md`, `templates/`, or `skills/fe-*/` inside `senior-fe-studio`.

## 1. Frozen Curriculum Protection

`docs/curriculum.fe.v1.json` (`v1.0`, 16 topics: `10 P0`, `5 P1`, `1 P2`) is **FINAL FROZEN**.
- Never add, remove, or reorder topics unless the user explicitly authorizes a version bump.
- Preserve exact topic IDs (`FE-01`–`FE-16`) and uniform folder slugs (`01-...`–`16-...`).

## 2. Skill Hygiene & Strict Isolation

- All skills under `skills/` MUST use the `fe-*` prefix so they never collide with `daily-coding-challenge` or `fp-*`.
- Every `SKILL.md` MUST include valid YAML frontmatter (`name` matching folder <= 80 chars, `description` 20..500 chars) and zero local macOS `file://` paths.

## 3. Mandatory Verification

Run from repo root before committing or pushing:
```bash
npm run validate
```
This runs `validate-repo.mjs`, `scripts/tests/scripts.test.mjs`, `validate-topic.mjs --all`, and `update-portal.mjs --check` (including auto-route freshness for Angular & React).
