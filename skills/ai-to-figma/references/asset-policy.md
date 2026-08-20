# Asset policy

## Classify before sourcing

Classify every visual as one of:

- identity-critical brand or product media;
- user-provided ordinary media;
- code-native UI or decoration;
- missing non-identity subject that may be generated.

Record the classification in `design.md`.

## Logos and brand marks

Never generate, crop from a UI screenshot, or approximately redraw an existing logo.

Search in this order:

1. user-provided original files;
2. the current project or designated asset directory;
3. a product URL supplied by the user;
4. the brand’s official site, brand center, press kit, or first-party CDN.

Process user-provided URLs before broader discovery. Use only first-party sources; reject aggregators, wiki screenshots, logo collections, and third-party replicas. Prefer SVG, then transparent PNG or WebP. Compare the retrieved variant with the reference for geometry, color, orientation, and lockup.

Record source URL and retrieval date. Localize external SVG dependencies. If no matching first-party asset exists, stop and ask for the original. Logo exploration is allowed only when the user explicitly requests a new identity rather than reconstruction.

## Identity-critical media

Use an original or first-party source when a product, package, person, mascot, or character must remain exactly the same. Resizing, format conversion, and background removal are allowed; regenerating it and presenting it as the original is not.

## Ordinary supplied media

Preserve the source under `assets/originals/`. Create optimized or transparent derivatives under `assets/final/`. Never overwrite the source. Do not modify content beyond the user’s request.

## Code-native visuals

Build UI components, charts, status bars, gradients, grids, badges, dividers, simple geometric texture, and ordinary text in HTML/CSS/inline SVG. Build generic product-interface icons with MingCute Core according to `icon-system.md`. Do not call image generation for them.

## Generated subjects

Generate only when the source is missing, identity fidelity is not required, and the subject materially contributes to the composition or meaning. Suitable subjects include people, avatars, generic mascots, product-style renders, photos, rich illustrations, and scene thumbnails.

Generate each distinct asset separately. Do not put UI copy, buttons, logos, trademarks, or required page backgrounds inside the bitmap. Persist the selected final into the task workspace and record the exact prompt.

Follow `transparent-assets.md` whenever the generated subject needs alpha.
