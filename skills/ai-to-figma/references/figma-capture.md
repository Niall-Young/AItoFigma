# Figma code-to-canvas capture

## Target resolution

Support only Figma Design URLs. Extract `fileKey` from `/design/<fileKey>/...` and convert a URL `node-id=1-2` to node ID `1:2`. Use a node only when the user explicitly designates it as the destination.

The delivery mode must already be resolved through `target-resolution.md` before local work begins. Immediately before the first Figma write, call `whoami` again. For an existing target, require metadata/page access under the current identity. For a new target, require the submitted account identity and plan key to remain present, load the available Figma create-file skill before `create_new_file`, create editor type `design` in that plan's Drafts, and reuse the returned file key. If identity, plan, or access changed, stop and rerun the delivery-target gate. Never store account identifiers, plan keys, or file keys in the repository.

## Pre-capture

Read the target’s top-level page list before capture. Confirm the local page is served from `127.0.0.1`, all assets return successfully, and local validation passes.

## Capture sequence

1. Call `generate_figma_design` with the target `fileKey` and optional destination `nodeId`, without a capture ID.
2. Save the exact returned capture snippet in a task-temporary file.
3. Run `serve-preview.mjs` with `--inject-file` so the snippet is inserted into the HTTP response only.
4. Load the local page in a JavaScript-capable browser.
5. Poll `generate_figma_design` with the same `fileKey` and returned `captureId` every five seconds, at most ten times.
6. Stop when status is completed or failed.

Each capture ID captures one page and is single-use. Generate a new ID for every artboard and every diagnosed retry. Capture multiple artboards sequentially because the connector does not support parallel tool calls reliably.

## Locate and verify output

Prefer the node/page identifier returned by completion. If absent, reread top-level pages and diff against the pre-capture list. Read metadata for the output and request a screenshot of the exact captured node.

Keep the code-to-canvas result as the deliverable. Do not build a parallel `use_figma` version, delete the capture, switch to clipboard payloads, or replace it with image/SVG import unless the user explicitly changes the delivery contract.
