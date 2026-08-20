import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const scaffold = path.join(projectRoot, "scripts", "scaffold.mjs");
const validator = path.join(projectRoot, "scripts", "validate-html.mjs");
const serverScript = path.join(projectRoot, "scripts", "serve-preview.mjs");

function createTask(root, device, slug) {
  return JSON.parse(execFileSync(process.execPath, [scaffold, "--root", root, "--device", device, "--slug", slug], { encoding: "utf8" }));
}

function validate(file, device) {
  const output = execFileSync(process.execPath, [validator, "--file", file, "--device", device, "--json"], { encoding: "utf8" });
  return JSON.parse(output);
}

test("validates generated Web and Mobile shells", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "ai-to-figma-validate-"));
  try {
    const web = createTask(root, "web", "web");
    const mobile = createTask(root, "mobile", "mobile");
    assert.equal(validate(path.join(web.taskDir, "index.html"), "web").valid, true);
    assert.equal(validate(path.join(mobile.taskDir, "index.html"), "mobile").valid, true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("rejects a remote runtime and missing capture root", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "ai-to-figma-invalid-"));
  try {
    const task = createTask(root, "web", "invalid");
    const file = path.join(task.taskDir, "index.html");
    const invalid = readFileSync(file, "utf8")
      .replace("data-figma-capture-root", "data-missing-capture-root")
      .replace("</body>", '<script src="https://example.com/react.js"></script></body>');
    writeFileSync(file, invalid);
    assert.throws(() => validate(file, "web"));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("preview server injects a capture snippet without modifying source HTML", async () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "ai-to-figma-server-"));
  const task = createTask(root, "web", "preview");
  const htmlPath = path.join(task.taskDir, "index.html");
  const before = readFileSync(htmlPath, "utf8");
  const snippetPath = path.join(root, "snippet.html");
  writeFileSync(snippetPath, '<script data-test-capture>window.testCapture = true;</script>');

  const child = spawn(process.execPath, [serverScript, "--dir", task.taskDir, "--port", "0", "--inject-file", snippetPath], {
    stdio: ["ignore", "pipe", "pipe"],
  });
  try {
    const serverInfo = await new Promise((resolve, reject) => {
      let output = "";
      const timeout = setTimeout(() => reject(new Error("Preview server did not start")), 5000);
      child.stdout.on("data", (chunk) => {
        output += chunk.toString();
        const newline = output.indexOf("\n");
        if (newline >= 0) {
          clearTimeout(timeout);
          resolve(JSON.parse(output.slice(0, newline)));
        }
      });
      child.once("error", reject);
      child.once("exit", (code) => {
        if (code && code !== 0) reject(new Error(`Preview server exited with ${code}`));
      });
    });
    const response = await fetch(serverInfo.url);
    const html = await response.text();
    assert.equal(response.status, 200);
    assert.match(html, /data-test-capture/);
    assert.equal(readFileSync(htmlPath, "utf8"), before);
  } finally {
    child.kill("SIGTERM");
    await new Promise((resolve) => child.once("exit", resolve));
    rmSync(root, { recursive: true, force: true });
  }
});
