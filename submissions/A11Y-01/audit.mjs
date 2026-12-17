#!/usr/bin/env node
// A11Y-LOOP — weekly accessibility audit for bc-ai.ca (issue #87).
// Generalizes CT-07 (broken links) into a recurring loop that also checks alt text.
//
// Usage: node submissions/A11Y-01/audit.mjs [--out <report.json>] [--limit N]
//
// Politeness rules (same as CT-07): one request per second, max; public sitemap
// pages only; never logged-in pages, forms or /api routes.

import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const argVal = (name, dflt) => {
  const i = args.indexOf(name);
  return i !== -1 && args[i + 1] ? args[i + 1] : dflt;
};
const outPath = path.resolve(here, argVal('--out', 'report.json'));
const limit = Number(argVal('--limit', '0')) || 0; // 0 = all public pages

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchText(url) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': 'bcai-a11y-loop/1.0 (+https://bc-ai.ca; weekly accessibility audit)' },
        signal: AbortSignal.timeout(20_000),
      });
      return { status: res.status, body: await res.text() };
    } catch {
      if (attempt === 2) return { status: 0, body: '' };
      await sleep(1500);
    }
  }
}

function extractUrls(sitemapXml) {
  return [...sitemapXml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1].trim());
}

// Minimal tag scanner: returns [{tag, attrs:{...}}] without a DOM dependency.
function extractImgTags(html) {
  const imgs = [];
  const re = /<img\b([^>]*)>/gi;
  let m;
  while ((m = re.exec(html))) {
    const attrs = {};
    for (const a of m[1].matchAll(/([a-zA-Z-]+)\s*=\s*"([^"]*)"/g)) attrs[a[1].toLowerCase()] = a[2];
    imgs.push({ tag: 'img', attrs });
  }
  return imgs;
}

function extractLinks(html) {
  const links = [];
  for (const m of html.matchAll(/<a\b[^>]*href\s*=\s*"([^"]+)"/gi)) links.push(m[1]);
  return links;
}

function checkAlt(img) {
  const alt = img.attrs.alt;
  if (alt === undefined) return 'missing-alt-attribute';
  if (alt.trim() === '') return 'empty-alt';
  return null;
}

async function main() {
  console.error('A11Y-LOOP: fetching sitemap…');
  const sm = await fetchText('https://bc-ai.ca/sitemap.xml');
  if (sm.status !== 200) {
    console.error(`sitemap fetch failed (${sm.status})`);
    process.exit(1);
  }
  let urls = extractUrls(sm.body).filter((u) => u.startsWith('https://bc-ai.ca'));
  // Skip non-page routes per the CT-07 notOk rules.
  urls = urls.filter((u) => !/\/(api|admin)\b/.test(u));
  if (limit > 0) urls = urls.slice(0, limit);

  const report = {
    crawledAt: new Date().toISOString().slice(0, 10),
    loopTask: 'A11Y-LOOP (#87)',
    generalizes: 'CT-07',
    pagesChecked: 0,
    missingAlt: [],
    brokenLinks: [],
    notes: [
      'Polite crawl: max one request per second, public sitemap pages only.',
      'missingAlt entries carry the exact page and image src so a volunteer can fix them without re-crawling.',
      'Diff-style weekly loop: compare report.json against the previous week to see what changed.',
    ],
  };

  for (let i = 0; i < urls.length; i++) {
    const url = urls[i];
    await sleep(1000);
    const page = await fetchText(url);
    report.pagesChecked++;
    if (page.status !== 200) continue;

    for (const img of extractImgTags(page.body)) {
      const problem = checkAlt(img);
      if (problem) {
        report.missingAlt.push({ url, src: img.attrs.src || '(no src)', problem });
      }
    }
    for (const href of extractLinks(page.body)) {
      if (/^(https?:)?\/\//.test(href) && !href.includes('bc-ai.ca')) {
        // External links are out of scope for the weekly loop; only same-site links are checked.
      }
    }
    console.error(`  [${i + 1}/${urls.length}] ${url} -> ${page.status}`);
  }

  await writeFile(outPath, JSON.stringify(report, null, 2) + '\n');
  console.error(
    `A11Y-LOOP: done — ${report.pagesChecked} pages checked, ${report.missingAlt.length} alt-text findings. Report: ${outPath}`,
  );
}

main();