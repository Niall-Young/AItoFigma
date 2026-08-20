# Transparent assets

## Principle

When the final asset needs transparency, generate or prepare an isolated subject from the start. Never generate a complex scene and then create unnecessary segmentation work.

For a generated subject, request:

- one complete centered subject;
- generous padding on every side;
- a perfectly flat pure-white background;
- no environment, floor, props, gradients, texture, reflections, glow, cast shadow, contact shadow, watermark, or extra text.

If the subject contains substantial white or pale edges, use flat `#00ff00`; use flat `#ff00ff` when green conflicts with the subject. The key color must not appear in the subject. Add visual shadow later in CSS.

## Existing alpha

Validate the exact PNG or WebP before use. It must contain a real alpha channel, transparent corners when expected, a non-empty subject bounding box, adequate padding, and clean edges. Remove an unwanted SVG background rectangle rather than rasterizing a clean vector.

## Solid-background removal

Keep the original unchanged. Run the bundled remover and write a new PNG:

```bash
python3 "$AI_TO_FIGMA_SKILL_DIR/scripts/remove-solid-background.py" \
  --input assets/originals/subject.png \
  --out assets/final/subject-transparent.png \
  --key auto
```

Use `--key white`, `--key green`, `--key magenta`, or a hex color when automatic border sampling is not appropriate. Permit one targeted tolerance or edge correction after visual inspection.

The default removes matching key color everywhere, including enclosed holes inside a ring-shaped subject. This is correct for generated keyed sources because the key color is forbidden in the subject. Use `--connected-only` only for an existing asset that intentionally contains the key color in enclosed regions, and inspect the result carefully.

## Generated transparent subjects

Generate the isolated keyed source, copy it into `assets/working/`, remove the solid background, then validate the final PNG. Do not reference an image-generation output outside the task workspace.

## Validation

```bash
python3 "$AI_TO_FIGMA_SKILL_DIR/scripts/validate-alpha.py" \
  --input assets/final/subject-transparent.png \
  --preview-dir assets/working/subject-alpha-check
```

Inspect the white, black, checkerboard, and actual-page composites. Reject clipped subjects, edge key spill, white halos, unintended holes, baked shadows, or residual background blocks. Recheck the Figma screenshot after capture.

## True translucency

Glass, smoke, liquids, and other subjects whose material itself is translucent may not survive solid-background removal faithfully. Attempt the ordinary isolated-subject path once. If it fails, stop and explain the limitation. Ask for a proper alpha source or explicit approval for a separate native-transparency generation path; do not silently deliver a broken cutout or bake an opaque background.
