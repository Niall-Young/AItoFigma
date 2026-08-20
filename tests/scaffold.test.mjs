import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const scaffold = path.join(projectRoot, "scripts", "scaffold.mjs");

function runScaffold(root, device, slug) {
  const output = execFileSync(process.execPath, [scaffold, "--root", root, "--device", device, "--slug", slug], { encoding: "utf8" });
  return JSON.parse(output);
}

test("scaffolds a Web task with the correct contract", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "ai-to-figma-web-"));
  try {
    const result = runScaffold(root, "web", "Analytics Landing");
    assert.equal(result.width, 1440);
    assert.equal(result.minHeight, 900);
    const html = readFileSync(path.join(result.taskDir, "index.html"), "utf8");
    const spec = readFileSync(path.join(result.taskDir, "design.md"), "utf8");
    assert.match(html, /--canvas-width: 1440px/);
    assert.match(html, /--canvas-min-height: 900px/);
    assert.doesNotMatch(html, /<[^>]+data-ios-status-bar/);
    assert.match(spec, /Device: web/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("scaffolds a Mobile task with complete iOS chrome", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "ai-to-figma-mobile-"));
  try {
    const result = runScaffold(root, "mobile", "Mobile Feed");
    assert.equal(result.width, 375);
    assert.equal(result.minHeight, 812);
    const html = readFileSync(path.join(result.taskDir, "index.html"), "utf8");
    for (const attribute of ["data-ios-status-bar", "data-ios-content", "data-ios-home-area", "data-ios-home-indicator"]) {
      assert.match(html, new RegExp(attribute));
    }
    assert.match(html, /--ios-status-height: 44px/);
    assert.match(html, /--ios-content-min-height: 734px/);
    assert.match(html, /--ios-home-height: 34px/);
    assert.match(html, /width: 134px/);
    assert.match(html, /height: 5px/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("refuses to overwrite an existing task directory", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "ai-to-figma-existing-"));
  try {
    runScaffold(root, "web", "same-task");
    assert.throws(() => runScaffold(root, "web", "same-task"));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
