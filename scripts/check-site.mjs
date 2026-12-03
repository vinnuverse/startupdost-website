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
const pages = ["index.html", "about.html", "services.html", "work.html", "contact.html", "marketing-agency-ahmedabad.html"];
const errors = [];

async function load(relativePath) {
  try {
    return await readFile(path.join(root, relativePath), "utf8");
  } catch {
    errors.push("Missing required file: " + relativePath);
    return "";
  }
}

async function checkLocalFile(page, relativePath, label) {
  try {
    await access(path.resolve(root, relativePath), constants.R_OK);
    return true;
  } catch {
    errors.push(page + ": missing " + label + ' "' + relativePath + '"');
    return false;
  }
}

for (const page of pages) {
  const html = await load(page);
  if (!html) continue;

  if (!/^<!doctype html>/i.test(html.trimStart())) errors.push(page + ": missing HTML doctype");
  if (!/<html\b[^>]*lang=/i.test(html)) errors.push(page + ": missing document language");
  if (!/<meta\s+name=["']viewport["']/i.test(html)) errors.push(page + ": missing responsive viewport");
  if (!/<main\b[^>]*id=["']main-content["']/i.test(html)) errors.push(page + ": missing main landmark");
  if (!/href=["']#main-content["']/.test(html)) errors.push(page + ": missing skip link");

  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
  const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
  for (const id of [...new Set(duplicateIds)]) errors.push(page + ': duplicate id "' + id + '"');

  const currentLinks = [...html.matchAll(/<a\b[^>]*aria-current=["']page["'][^>]*>/g)];
  if (currentLinks.length !== 1) {
    errors.push(page + ": expected one current-page navigation link, found " + currentLinks.length);
  }

  for (const [, href] of html.matchAll(/\bhref=["']([^"']+)["']/g)) {
    if (/^(https?:|mailto:|tel:|javascript:|data:)/i.test(href)) continue;
    const parts = href.split("#");
    const filePart = parts[0];
    const fragment = parts[1];
    const targetPath = filePart || page;
    if (!(await checkLocalFile(page, targetPath, "local link"))) continue;

    if (fragment && /\.html?$/i.test(targetPath)) {
      const targetHtml = filePart ? await readFile(path.resolve(root, filePart), "utf8") : html;
      if (!targetHtml.includes('id="' + fragment + '"') && !targetHtml.includes("id='" + fragment + "'")) {
        errors.push(page + ': missing anchor "' + href + '"');
      }
    }
  }

  for (const [, src] of html.matchAll(/\bsrc=["']([^"']+)["']/g)) {
    if (/^(https?:|data:)/i.test(src)) continue;
    await checkLocalFile(page, src, "local asset");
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
if ((css.match(/:root\s*\{/g) || []).length !== 1) {
  errors.push("styles.css: expected one central design-token block");
}

const js = await load("assets/js/main.js");
if (!js.includes('"use strict"')) errors.push("main.js: strict mode is not enabled");

if (errors.length) {
  console.error("\nStartupDost checks failed:");
  for (const error of errors) console.error("  - " + error);
  process.exitCode = 1;
} else {
  console.log("StartupDost checks passed: " + pages.length +
    " pages, local links, assets, landmarks, navigation and CSS structure.");
}
