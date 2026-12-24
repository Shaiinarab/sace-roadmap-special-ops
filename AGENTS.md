---
type: AgentInstructions
okf_version: "0.3"
title: Special Ops Roadmap | SACE — agent instructions
description: Per-repo agent harness for sace-roadmap-special-ops (Uni roadmap folder special-ops-roadmap). Pointer-style; the Uni spine at ../../AGENTS.md and the sace-roadmap skill hold the standards.
tags: [sace, uni, instructions, okf, special-ops-roadmap]
status: active
verified: 2026-12-11
---

# Special Ops Roadmap | SACE — agent instructions

Repo `sace-roadmap-special-ops` (folder `association/roadmaps/special-ops-roadmap/`, independent git clone — the Uni
workspace is not one repo, so there is no workspace-level undo here).

## Read first (pointers, do not rediscover)

- `../../AGENTS.md` — Uni spine: pathway standard, fonts standard, file/git safety.
- `../../README.md` — taxonomy authority (naming `sace-<kind>-<subject>`).
- `../../docs/2026-12-11-sace-status.md` — live state + checks actually run.
- `../../wants/wants.md` — things the owner must supply; never invent them.
- `../../.agents/skills/sace-roadmap/SKILL.md` — the sace-roadmap skill.

## Local shape (verified 2026-12-11)

- `index.html` (title above), `stages.html`, `README.md`, `assets/sace-pathway.css`.
## Standards that apply here

- Pathway chrome: `.sace-bar`, `.sace-start`, `#sace-diag`, `#next-steps`, plus `stages.html`.
- Fonts: self-hosted Vazirmatn — `assets/fonts.css` linked in `index.html` AND
  `stages.html` immediately BEFORE `sace-pathway.css`; canonical copy is
  `../zand-researcher/`. No CDN-only Persian fonts, no named-stack-only hope.
- Humanized Persian, level-banded beginner → mid → final; diagnostic places, never gates.

## Safety (full rules in ../../AGENTS.md)

- Never hard-delete; never bulk `sed -i`; `write_file` replaces whole files —
  append via str_replace/python and `wc -l` after.
- Never print tokens/`.env` values. Push only on explicit ask, small commits, no force-push.
- `media/technofan/` (Uni root) belongs to another agent: top-level `ls` only.

## Verify (only what you touched)

- Live: `curl --noproxy '*' -s https://shaiinarab.github.io/sace-roadmap-special-ops/assets/fonts.css`
  and one `.woff2` → 200; confirm the fonts.css link is in the live HTML.
- Frontmatter: every concept `.md` needs parseable YAML + non-empty `type`.
- Report honestly what ran and what did not.
