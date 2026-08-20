# Transparent assets

## Principle

When the final asset needs transparency, generate or prepare an isolated subject from the start. Never generate a complex scene and then create unnecessary segmentation work.

For a generated subject, request:

- one complete centered subject;
- generous padding on every side;
- one perfectly flat key-color background selected from the matrix below;
- no environment, floor, props, background gradients, texture, reflections, unrelated ambient glow, cast shadow, contact shadow, watermark, or extra text.

Choose the key and removal mode before generation. Classify both the subject palette and its material:

| Subject | Key background | Mode |
| --- | --- | --- |
| light or white, solid | pure black | `solid-key` |
| dark or black, solid | pure white | `solid-key` |
| mixed light and dark, solid | pure green or magenta absent from the subject | `solid-key` |
| light, glowing, or translucent | pure black | `light-on-black` |
| dark, glowing, or translucent | pure white | `dark-on-white` |
| mixed light and dark, translucent | pure green or magenta absent from the subject | `chroma-matte` |

Never default to white without checking the subject. A black or white key must not collide with the subject's outlines, shadows, or highlights. Green and magenta keys are forbidden when that color occurs in the subject. Add visual shadows later in CSS; a glow or translucency that belongs to the subject itself may remain in the generated asset.

## Existing alpha

Validate the exact PNG or WebP before use. It must contain a real alpha channel, transparent corners when expected, a non-empty subject bounding box, adequate padding, and clean edges. Remove an unwanted SVG background rectangle rather than rasterizing a clean vector.

## Solid-background removal

Keep the original unchanged. Run the bundled remover and write a new PNG:

```bash
python3 "$AI_TO_FIGMA_SKILL_DIR/scripts/remove-solid-background.py" \
  --input assets/originals/subject.png \
  --out assets/final/subject-transparent.png \
  --key black \
  --mode light-on-black
```

`--key` accepts `auto`, `black`, `white`, `green`, `magenta`, or a hex color. Use `auto` only for an existing asset with an already known flat border; generated assets must use an explicit key and mode. `solid-key` remains the default mode for compatibility. `light-on-black` requires pure black, `dark-on-white` requires pure white, and `chroma-matte` requires pure green or magenta.

Use `solid-key` for opaque subjects. The two black/white matte modes reconstruct soft alpha and unmatted RGB for predominantly light or dark translucent subjects. `chroma-matte` estimates alpha from the non-key channels and unmattes the keyed color, so the chosen chroma color must be absent from the subject.

The default removes matching key color everywhere, including enclosed holes inside a ring-shaped subject. This is correct for generated keyed sources because the key color is forbidden in the subject. Use `--connected-only` only for an existing asset that intentionally contains the key color in enclosed regions, and inspect the result carefully.

## Generated transparent subjects

Generate the isolated keyed source, copy it into `assets/working/`, remove the solid background, then validate the final PNG. Do not reference an image-generation output outside the task workspace.

## Validation

```bash
python3 "$AI_TO_FIGMA_SKILL_DIR/scripts/validate-alpha.py" \
  --input assets/final/subject-transparent.png \
  --preview-dir assets/working/subject-alpha-check \
  --source-key black
```

Pass the explicit generated key to `--source-key`; omit it only when validating an existing alpha asset with unknown provenance. This prevents a legitimate green subject from being rejected after a magenta key, or vice versa. Inspect the white, black, checkerboard, and actual-page composites. Reject clipped subjects, edge key spill, white, gray, or black halos, unintended holes, flattened translucent regions, baked shadows, or residual background blocks. If the first result is not clean, permit one targeted change of key or mode based on the observed failure. Do not repeatedly widen tolerances to force a pass. Recheck the Figma screenshot after capture.

## True translucency

Predominantly light or dark translucent subjects may use their matching black/white matte mode. Mixed-lightness translucency may use `chroma-matte` only when one supported chroma key is absent from the subject. A single keyed image cannot reliably recover a subject that contains both chroma keys or otherwise conflicts with every safe key. After one evidence-based key or mode correction, stop and explain the limitation. Ask for a proper alpha source or explicit approval for a separate native-transparency generation path; do not silently deliver a broken cutout or bake an opaque background.
