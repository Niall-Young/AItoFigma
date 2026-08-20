# Workflow

Use this state machine for every run. Do not reorder its write gates.

## 1. Resolve intent

Identify the brief, reference inputs, Figma target, device, and fidelity language. A Figma URL must have one explicit role: reference or target. Ask when its role is ambiguous.

Choose one mode:

- **Reconstruction:** preserve visible hierarchy, layout, copy, component treatment, and visual rhythm.
- **Adaptation:** extract visual language, then create a new information architecture for the brief.
- **Independent planning:** plan both structure and visual direction from the brief.

## 2. Create the task workspace

Run the bundled `scripts/scaffold.mjs` from the Skill directory with a stable slug and device. Work only inside the resulting `.ai-to-figma/<slug>/` directory. Never overwrite an existing task directory.

The scaffold creates `design.md`, asset directories, and `validation-report.json`; it must not create `index.html`. Complete `design.md` using `references/design-spec.md` before HTML exists.

## 3. Resolve assets

Inventory every distinct non-text visual in the Visual Asset Plan before HTML implementation, including hero art, logos, photos, illustrations, avatars, thumbnails, generic icons, device-native visuals, and composition-significant CSS or inline SVG. Show the completed decision table to the user, then continue automatically unless an item is blocked.

Resolve first-party logos and identity-critical product media before deciding whether image generation is needed. Generate, localize, process, and inspect every file asset; record evidence keyed by asset ID. Follow `asset-policy.md` and `transparent-assets.md`.

Hard gate: every row must be `ready`. Run `scripts/validate-design.mjs`, then `scripts/init-html.mjs`; never create HTML directly. If any row is `blocked`, stop and report the required user action.

## 4. Build and review HTML

Follow `canvas-specs.md` and `html-authoring.md`. Mark each implementation with the matching `data-visual-id`. Run `scripts/validate-html.mjs` with both `--file` and `--design`, then run `scripts/serve-preview.mjs`, render at the target width, and inspect the full page. Fix missing backgrounds, clipped text, broken assets, overflow, visual-plan mismatches, and visual mismatch before Figma work.

Hard gate: do not request a capture while the local validation report has errors or the visual review is incomplete.

## 5. Resolve the Figma target

For an existing target, parse its Design file key and optional destination node. For a missing target, call Figma `whoami`; use a single available plan automatically, or ask the user to select when multiple plans exist. Load the Figma create-file guidance before creating a Design file.

Do not persist account identifiers, plan keys, or user-specific file keys in this skill.

## 6. Capture

Record the target file’s top-level pages before capture. Request a new `generate_figma_design` capture ID, serve the local page with the returned snippet injected in-memory, and load it in a JavaScript-capable browser. Poll every five seconds, at most ten times.

Each capture ID is single-use. Capture multiple artboards sequentially.

## 7. Verify

Locate the output from the capture result or by diffing the page list. Read metadata and obtain a screenshot. Check dimensions, hierarchy, text, opaque backgrounds, image alpha, iOS chrome, and long-page completeness.

## 8. Recover or finish

On failure, diagnose the actual class before changing anything. Permit one targeted correction and one new capture ID. If the corrected attempt fails, stop. Preserve `design.md`, HTML, assets, server diagnostics, and the validation report.

Final reporting must distinguish:

- successful capture and verification;
- successful local build but blocked Figma delivery;
- asset or permission blocker;
- remaining visual approximations.

Return the task directory, local preview URL when still active, generated or retrieved asset paths, Figma URL, verified node/page, and limitations.
