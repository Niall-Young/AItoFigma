# AI to Figma

[中文说明](README.zh-CN.md)

`ai-to-figma` is a Codex-first Agent Skill that plans or reconstructs a web/iOS screen as capture-safe static HTML and sends the rendered page directly into a Figma Design file through Figma MCP code-to-canvas.

## What it guarantees

- Web canvases are 1440 px wide and at least 900 px tall.
- Mobile canvases are 375 px wide, at least 812 px tall, and include an editable iOS status bar and home indicator.
- `design.md` is written before HTML.
- Existing logos come from first-party assets, never image generation.
- Generated transparent subjects start on a plain white or contrasting key background and are cut out locally.
- HTML is previewed and checked before Figma capture.
- Figma output is reread and visually verified before success is reported.

## Install

The repository root is the skill root. Link or copy it into your Codex skills directory:

```bash
ln -s /absolute/path/to/AItoFigma "${CODEX_HOME:-$HOME/.codex}/skills/ai-to-figma"
```

Connect the Figma MCP server before invoking the skill. Image cleanup uses Python and Pillow only when transparency is required:

```bash
python3 -m pip install -r requirements-image.txt
```

The HTML and preview tooling has no third-party Node dependencies.

## Use

```text
Use $ai-to-figma to design a 1440 px analytics landing page and send it to this Figma file: <target URL>.
```

```text
Use $ai-to-figma to recreate this screenshot as a 375 px iOS screen. Include the complete status bar and home indicator, then capture it into Figma.
```

```text
Use $ai-to-figma to use this Figma frame as visual-language reference, plan a new onboarding page, and create a new Figma Design file for the result.
```

More prompts are in [examples/prompts.md](examples/prompts.md).

## Development

```bash
npm test
python3 "${CODEX_HOME:-$HOME/.codex}/skills/.system/skill-creator/scripts/quick_validate.py" .
```

For a real end-to-end check, create a disposable Figma Design file, capture one Web page and one iOS long page, then verify both with Figma metadata and screenshots. Capture IDs are single-use, and test files are not automatically deleted.

## Important limits

- Figma Design files are supported; FigJam, Slides, and Make are not.
- If an official logo cannot be found, the run stops instead of inventing one.
- Exact identity reconstruction requires an original or first-party asset.
- Glass, smoke, and genuinely translucent subjects may require a user-supplied alpha asset or a separately approved native-transparency path.

MIT licensed. See [LICENSE](LICENSE).
