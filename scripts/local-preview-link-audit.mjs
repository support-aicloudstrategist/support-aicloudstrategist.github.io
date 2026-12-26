#!/usr/bin/env node
/**
 * LOCAL PREVIEW ONLY — crawl internal links from the three-pillar restore.
 * Usage: node scripts/local-preview-link-audit.mjs [--fix]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const FIX = process.argv.includes("--fix");

function loadRedirects() {
  const map = new Map();
  const raw = fs.readFileSync(path.join(ROOT, "_redirects"), "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const parts = trimmed.split(/\s+/);
    if (parts.length < 2) continue;
    const [from, to] = parts;
    map.set(from.replace(/\/$/, "") || "/", to.split("?")[0]);
  }
  return map;
}

function resolveFile(urlPath) {
  let p = urlPath.split(/[?#]/)[0] || "/";
  if (!p.startsWith("/")) p = "/" + p;
  p = p.replace(/\/+/g, "/");
  const candidates = [];
  if (p.endsWith("/")) {
    candidates.push(path.join(ROOT, p.slice(1), "index.html"));
  } else if (p.endsWith(".html")) {
    candidates.push(path.join(ROOT, p.slice(1)));
    candidates.push(path.join(ROOT, p.slice(1).replace(/\.html$/, ""), "index.html"));
  } else {
    candidates.push(path.join(ROOT, p.slice(1), "index.html"));
    candidates.push(path.join(ROOT, p.slice(1) + ".html"));
    candidates.push(path.join(ROOT, p.slice(1)));
  }
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  return null;
}

function applyRedirect(urlPath, redirects) {
  let p = urlPath.split(/[?#]/)[0] || "/";
  const noSlash = p.replace(/\/$/, "") || "/";
  if (redirects.has(noSlash)) return redirects.get(noSlash);
  if (redirects.has(p)) return redirects.get(p);
  // wildcard-ish: /blog/* style already expanded in file as prefixes — check prefix rules
  for (const [from, to] of redirects.entries()) {
    if (from.endsWith("/*")) {
      const base = from.slice(0, -1); // keep trailing /
      if (p.startsWith(base) || noSlash.startsWith(base.slice(0, -1))) return to;
    }
  }
  return p;
}

function extractLinks(html) {
  const out = new Set();
  const re = /\b(?:href|src|action)=["']([^"']+)["']/gi;
  let m;
  while ((m = re.exec(html))) {
    out.add(m[1]);
  }
  return [...out];
}

function normalizeInternal(href) {
  if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("javascript:") || href.startsWith("data:") || href.startsWith("https://wa.me") || href.startsWith("https://cal.com") || href.startsWith("https://www.linkedin") || href.startsWith("https://youtube") || href.startsWith("https://youtu") || href.startsWith("https://fonts.") || href.startsWith("https://cdn.") || href.startsWith("https://static.") || href.startsWith("https://www.google") || href.startsWith("https://googletagmanager") || href.startsWith("https://schema.org")) {
    return null;
  }
  if (href.startsWith("https://aicloudstrategist.com")) {
    return href.replace("https://aicloudstrategist.com", "") || "/";
  }
  if (href.startsWith("http://") || href.startsWith("https://")) return null;
  if (href.startsWith("//")) return null;
  return href.startsWith("/") ? href.split(/[?#]/)[0] : null; // skip relative non-root for this pass except we resolve later
}

const redirects = loadRedirects();
const seeds = [
  "/",
  "/contact.html",
  "/contact/",
  "/free-business-review/",
  "/pricing/",
  "/about/",
  "/resources/",
  "/services/",
  "/ai-creative-studio/",
  "/case-studies/",
];

const queue = [...seeds];
const seenPages = new Set();
const broken = [];
const okLinks = [];
const assetBroken = [];

while (queue.length) {
  const page = queue.shift();
  const resolvedPage = applyRedirect(page, redirects);
  const file = resolveFile(resolvedPage);
  const key = resolvedPage;
  if (seenPages.has(key)) continue;
  seenPages.add(key);
  if (!file) {
    broken.push({ from: "(seed)", href: page, resolved: resolvedPage });
    continue;
  }
  if (!file.endsWith(".html")) continue;
  const html = fs.readFileSync(file, "utf8");
  for (const href of extractLinks(html)) {
    // root-relative and same-site absolute only for page crawl; also check relative against page dir
    let target = normalizeInternal(href);
    if (target === null) {
      if (href.startsWith("/") && !href.startsWith("//")) {
        // assets/css/js/images/api
        target = href.split(/[?#]/)[0];
      } else if (!href.includes(":") && !href.startsWith("#")) {
        const dir = path.posix.dirname(resolvedPage.endsWith("/") ? resolvedPage + "index.html" : resolvedPage);
        target = path.posix.normalize(path.posix.join(dir === "." ? "/" : dir, href)).split(/[?#]/)[0];
        if (!target.startsWith("/")) target = "/" + target;
      } else {
        continue;
      }
    }
    if (target.startsWith("/api/")) {
      okLinks.push({ from: resolvedPage, href: target, kind: "api" });
      continue;
    }
    const afterRedirect = applyRedirect(target, redirects);
    const hit = resolveFile(afterRedirect);
    if (!hit) {
      const isAsset = /\.(css|js|mjs|png|jpe?g|gif|svg|webp|ico|pdf|json|txt|xml|woff2?|map)$/i.test(afterRedirect);
      (isAsset ? assetBroken : broken).push({ from: resolvedPage, href: target, resolved: afterRedirect });
      continue;
    }
    okLinks.push({ from: resolvedPage, href: target });
    if (hit.endsWith(".html") && !seenPages.has(afterRedirect)) {
      queue.push(afterRedirect);
    }
  }
}

const report = {
  pages_crawled: seenPages.size,
  ok_link_samples: okLinks.length,
  broken_pages: broken,
  broken_assets: assetBroken,
};

fs.writeFileSync(path.join(ROOT, "LOCAL_PREVIEW_LINK_AUDIT.json"), JSON.stringify(report, null, 2));
console.log(`Crawled ${seenPages.size} pages`);
console.log(`Broken page links: ${broken.length}`);
console.log(`Broken assets: ${assetBroken.length}`);
if (broken.length) {
  console.log("Sample broken:");
  for (const b of broken.slice(0, 40)) console.log(`  ${b.from} -> ${b.href} (resolved ${b.resolved})`);
}

if (FIX && broken.length) {
  const redirectPath = path.join(ROOT, "_redirects");
  let extra = "\n# LOCAL PREVIEW — auto-fixed broken internal links (do not push)\n";
  const added = new Set();
  for (const b of broken) {
    const from = (b.href.split(/[?#]/)[0] || "/").replace(/\/$/, "") || "/";
    if (added.has(from)) continue;
    // Prefer homepage for unknown marketing URLs; services hub for /services/*; resources for /resources/* /blog/*
    let to = "/";
    if (from.startsWith("/services")) to = "/services/";
    else if (from.startsWith("/resources") || from.startsWith("/blog") || from.startsWith("/publications")) to = "/resources/";
    else if (from.startsWith("/ai-creative")) to = "/ai-creative-studio/";
    else if (from.startsWith("/contact")) to = "/contact.html";
    else if (from.startsWith("/pricing")) to = "/pricing/";
    else if (from.startsWith("/free-business") || from.startsWith("/book")) to = "/free-business-review/";
    added.add(from);
    extra += `${from} ${to} 302\n`;
    if (!from.endsWith(".html")) extra += `${from}/ ${to} 302\n`;
  }
  fs.appendFileSync(redirectPath, extra);
  console.log(`Appended ${added.size} local preview redirects to _redirects`);
}
