# Agent Instructions

- Canonical project instructions are maintained in `.agents/AGENTS.md`. Read and follow that file as the source of truth.
- Read `.agents/settings.json` at the start of each task for repo, branch, and stack-specific settings.
- When a matching skill exists in `.agents/skills/`, read that `SKILL.md` plus its `references/context.md` and `templates/checklist.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
