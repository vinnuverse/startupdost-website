#!/usr/bin/env node
/**
 * Lightweight project checks for StartupDost.
 * Uses Node.js built-ins only; no dependency installation required.
 */
import { readFile, access } from "node:fs/promises";
import { constants } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pages = ["index.html", "about.html", "services.html", "work.html", "contact.html"];
const errors = [];
const contents = new Map();

async function load(relativePath) {
  try {
    const value = await readFile(path.join(root, relativePath), "utf8");
    contents.set(relativePath, value);
    return value;
  } catch {
    errors.push(`Missing required file: ${relativePath}`);
    return "";
  }
}

for (const page of pages) {
  const html = await load(page);
  if (!html) continue;

  if (!/^<!doctype html>/i.test(html.trimStart())) errors.push(`${page}: missing HTML doctype`);
  if (!/<html\b[^>]*lang=/i.test(html)) errors.push(`${page}: missing document language`);
  if (!/<meta\s+name=["']viewport["']/i.test(html)) errors.push(`${page}: missing responsive viewport`);
  if (!/<main\b[^>]*id=["']main-content["']/i.test(html)) errors.push(`${page}: missing main landmark`);
  if (!/href=["']#main-content["']/.test(html)) errors.push(`${page}: missing skip link`);

  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
  const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
  for (const id of [...new Set(duplicateIds)]) errors.push(`${page}: duplicate id "${id}"`);

  const currentLinks = [...html.matchAll(/<a\b[^>]*aria-current=["']page["'][^>]*>/g)];
  if (currentLinks.length !== 1) errors.push(`${page}: expected one current-page navigation link, found ${currentLinks.length}`);

  for (const [, href] of html.matchAll(/\bhref=["']([^"'#][^"']*|#([^"']+))["']/g)) {
    if (/^(https?:|mailto:|tel:|javascript:)/i.test(href)) continue;
    const [filePart, fragment] = href.split("#");
    const target = filePart ? path.resolve(root, filePart) : path.join(root, page);
    try {
      await access(target, constants.R_OK);
    } catch {
      errors.push(`${page}: broken local link "${href}"`);
      continue;
    }
    if (fragment) {
      const targetHtml = filePart ? await readFile(target, "utf8") : html;
      if (!new RegExp(`\\bid=["']${fragment.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}["']`).test(targetHtml)) {
        errors.push(`${page}: missing anchor "${href}"`);
      }
    }
  }
}

const css = await load("assets/css/styles.css");
let braceDepth = 0;
for (const character of css) {
  if (character === "{") braceDepth += 1;
  if (character === "}") braceDepth -= 1;
  if (braceDepth < 0) break;
}
if (braceDepth !== 0) errors.push("styles.css: unbalanced CSS braces");
if ((css.match(/:root\s*\{/g) || []).length !== 1) errors.push("styles.css: expected one central design-token block");

await load("assets/js/main.js");

if (errors.length) {
  console.error("\nStartupDost checks failed:");
  for (const error of errors) console.error(`  - ${error}`);
  process.exitCode = 1;
} else {
  console.log(`StartupDost checks passed: ${pages.length} pages, local links, landmarks, navigation, CSS structure.\n`);
}
