#!/usr/bin/env node

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

function parseArgs(argv) {
  const values = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith("--")) throw new Error(`Unexpected argument: ${arg}`);
    const key = arg.slice(2);
    const value = argv[i + 1];
    if (!value || value.startsWith("--")) throw new Error(`Missing value for --${key}`);
    values[key] = value;
    i += 1;
  }
  return values;
}

function normalizeSlug(value) {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  if (!slug) throw new Error("--slug must contain at least one letter or number");
  return slug;
}

function replaceTokens(source, tokens) {
  return source.replace(/\{\{([A-Z_]+)\}\}/g, (match, key) => {
    if (!(key in tokens)) throw new Error(`Template token has no value: ${key}`);
    return String(tokens[key]);
  });
}

function mobileContent() {
  return `    <header data-ios-status-bar aria-label="iOS status bar">
      <span class="ios-time">9:41</span>
      <span class="ios-status-icons" aria-hidden="true">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
          <rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="6" width="3" height="6" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" width="3" height="12" rx="1"/>
        </svg>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M1 4.5C4.9 1.1 11.1 1.1 15 4.5M3.6 7.1C6 5.1 10 5.1 12.4 7.1M6.3 9.5C7.3 8.8 8.7 8.8 9.7 9.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        </svg>
        <svg width="25" height="12" viewBox="0 0 25 12" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="0.75" y="0.75" width="21.5" height="10.5" rx="3.25" stroke="currentColor" stroke-width="1.5"/><rect x="2.5" y="2.5" width="18" height="7" rx="1.8" fill="currentColor"/><path d="M23.5 4V8C24.4 7.7 25 7 25 6C25 5 24.4 4.3 23.5 4Z" fill="currentColor"/>
        </svg>
      </span>
    </header>
    <section class="screen-content" data-ios-content>
      <!-- Replace with product content. -->
    </section>
    <footer data-ios-home-area aria-label="iOS home indicator area">
      <div data-ios-home-indicator></div>
    </footer>`;
}

function webContent() {
  return `    <section class="screen-content">
      <!-- Replace with product content. -->
    </section>`;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const device = args.device;
  if (!['web', 'mobile'].includes(device)) throw new Error("--device must be web or mobile");
  if (!args.slug) throw new Error("--slug is required");

  const slug = normalizeSlug(args.slug);
  const title = (args.title || slug.replace(/-/g, " ")).trim();
  const root = path.resolve(args.root || process.cwd());
  const taskDir = path.join(root, ".ai-to-figma", slug);
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const assetDir = path.resolve(scriptDir, "..", "assets");
  const width = device === "web" ? 1440 : 375;
  const minHeight = device === "web" ? 900 : 812;

  await mkdir(path.dirname(taskDir), { recursive: true });
  await mkdir(taskDir, { recursive: false });
  await Promise.all([
    mkdir(path.join(taskDir, "assets", "originals"), { recursive: true }),
    mkdir(path.join(taskDir, "assets", "working"), { recursive: true }),
    mkdir(path.join(taskDir, "assets", "final"), { recursive: true }),
  ]);

  const [htmlTemplate, specTemplate, runtimeManifest] = await Promise.all([
    readFile(path.join(assetDir, "capture-shell.html"), "utf8"),
    readFile(path.join(assetDir, "design-spec-template.md"), "utf8"),
    readFile(path.resolve(scriptDir, "..", "package.json"), "utf8").then(JSON.parse),
  ]);
  const mingcuteVersion = runtimeManifest.dependencies?.["@mingcute/svg"];
  if (!/^\d+\.\d+\.\d+$/.test(mingcuteVersion || "")) {
    throw new Error("@mingcute/svg must be pinned to an exact version in the Skill package.json");
  }

  const common = {
    TITLE: title,
    DEVICE: device,
    WIDTH: width,
    MIN_HEIGHT: minHeight,
    MINGCUTE_VERSION: mingcuteVersion,
  };
  const html = replaceTokens(htmlTemplate, {
    ...common,
    CAPTURE_CONTENT: device === "mobile" ? mobileContent() : webContent(),
  });
  const spec = replaceTokens(specTemplate, common);
  const report = {
    schemaVersion: 1,
    slug,
    device,
    expectedWidth: width,
    minimumHeight: minHeight,
    localValidation: "pending",
    visualValidation: "pending",
    figmaCapture: "pending",
    figmaVerification: "pending",
  };

  await Promise.all([
    writeFile(path.join(taskDir, "index.html"), html, { flag: "wx" }),
    writeFile(path.join(taskDir, "design.md"), spec, { flag: "wx" }),
    writeFile(path.join(taskDir, "validation-report.json"), `${JSON.stringify(report, null, 2)}\n`, { flag: "wx" }),
  ]);

  process.stdout.write(`${JSON.stringify({ taskDir, device, width, minHeight })}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
