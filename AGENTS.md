# Repository instructions

## Content boundaries

- Keep repository-level documentation, licensing, and contributor instructions at the project root.
- Keep the complete distributable Skill under `skills/ai-to-figma/`. Its `SKILL.md`, `agents/`, `assets/`, `examples/`, `references/`, runtime scripts, and runtime requirements must stay inside that directory.
- Treat `skills/ai-to-figma/` as the Skill source of truth. Do not place Skill runtime files at the repository root.
- Keep smoke tests, end-to-end captures, temporary fixtures, generated previews, and validation artifacts under `.ai-to-figma/` or another ignored temporary directory. Do not commit them as Skill or project content.
- Do not add a root package manifest solely to run temporary validation.

## Change requirements

- Preserve relative links inside the Skill when moving or renaming its resources.
- Keep the Chinese and English sections of `README.md` semantically aligned. Update `README.zh-CN.md` when the Chinese project instructions change.
- Validate the packaged Skill with the system `skill-creator` validator against `skills/ai-to-figma/`.
- Run any functional smoke checks from ignored local workspaces and report them separately from committed project files.
