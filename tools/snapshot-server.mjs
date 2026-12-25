#!/usr/bin/env node
// Saves the full CMS content and every uploaded image/video from a running
// iQibla server into backend/Seed/live-snapshot/.
// The backend seeds a fresh database from that folder and copies its media
// into the media root on startup, so any other server starts with the same data.
//
// Usage:
//   node tools/snapshot-server.mjs
//   node tools/snapshot-server.mjs --url https://example.com --out backend/Seed/live-snapshot
//   IQIBLA_SOURCE_URL=https://example.com npm run snapshot:save

import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);

function argValue(name, fallback) {
  const index = args.indexOf(`--${name}`);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
}

const source = argValue('url', process.env.IQIBLA_SOURCE_URL || 'https://iqibla.tail80ff19.ts.net').replace(/\/+$/, '');
const outDir = path.resolve(projectRoot, argValue('out', path.join('backend', 'Seed', 'live-snapshot')));
const mediaDir = path.join(outDir, 'media');
const CONCURRENCY = 4;

const UPLOAD_URL_RE = /^\/uploads\/([A-Za-z0-9][A-Za-z0-9._-]*)$/;

async function fetchWithRetry(url, options = {}, attempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, { ...options, redirect: 'follow' });
      if (response.ok) return response;
      lastError = new Error(`${response.status} ${response.statusText}`);
      if (response.status < 500 && response.status !== 429) break;
    } catch (error) {
      lastError = error;
    }
    if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, 800 * attempt));
  }
  throw new Error(`GET ${url} failed: ${lastError?.message ?? 'unknown error'}`);
}

function collectStrings(value, result = []) {
  if (typeof value === 'string') result.push(value);
  else if (Array.isArray(value)) for (const item of value) collectStrings(item, result);
  else if (value && typeof value === 'object') for (const item of Object.values(value)) collectStrings(item, result);
  return result;
}

async function runPool(items, worker, concurrency = CONCURRENCY) {
  let next = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (next < items.length) {
      const item = items[next];
      next += 1;
      await worker(item);
    }
  });
  await Promise.all(runners);
}

function localFileForAssetPath(url) {
  const clean = url.split(/[?#]/)[0];
  if (clean.startsWith('/src/assets/')) {
    return { url: clean, file: path.join(projectRoot, 'src', 'assets', ...clean.slice('/src/assets/'.length).split('/')) };
  }
  if (clean.startsWith('/video/')) {
    return { url: clean, file: path.join(projectRoot, 'public', 'video', ...clean.slice('/video/'.length).split('/')) };
  }
  return null;
}

console.log(`Source: ${source}`);
console.log(`Output: ${outDir}`);

const cmsResponse = await fetchWithRetry(`${source}/api/cms`, { headers: { Accept: 'application/json' } });
const cmsRaw = await cmsResponse.text();
let cms;
try {
  cms = JSON.parse(cmsRaw);
} catch {
  throw new Error('The server returned invalid JSON for /api/cms.');
}
if (!cms || typeof cms !== 'object' || !cms.theme || !Array.isArray(cms.products) || !Array.isArray(cms.media)) {
  throw new Error('The /api/cms response does not look like a valid CMS state.');
}

// Sizes come from the public media list when it is available.
const sizes = new Map();
try {
  const listResponse = await fetchWithRetry(`${source}/api/media`, { headers: { Accept: 'application/json' } });
  const list = await listResponse.json();
  if (Array.isArray(list)) {
    for (const item of list) {
      if (item && typeof item.url === 'string' && Number.isFinite(item.size)) sizes.set(item.url, item.size);
    }
  }
} catch (error) {
  console.warn(`Warning: could not read /api/media (${error.message}). Sizes will come from downloaded files.`);
}

const uploadUrls = new Set();
for (const item of cms.media) {
  if (item && typeof item.url === 'string') {
    const match = UPLOAD_URL_RE.exec(item.url.split(/[?#]/)[0]);
    if (match) uploadUrls.add(`/uploads/${match[1]}`);
  }
}
const bundledRefs = new Map();
for (const value of collectStrings(cms)) {
  const clean = value.split(/[?#]/)[0];
  if (UPLOAD_URL_RE.test(clean)) {
    uploadUrls.add(clean);
    continue;
  }
  const asset = localFileForAssetPath(clean);
  if (asset) bundledRefs.set(asset.url, asset.file);
}

await mkdir(mediaDir, { recursive: true });

let downloaded = 0;
let skipped = 0;
let failed = 0;
const manifestFiles = [];

await runPool([...uploadUrls].sort(), async (url) => {
  const fileName = UPLOAD_URL_RE.exec(url)[1];
  const target = path.join(mediaDir, fileName);
  const expectedSize = sizes.get(url);
  try {
    if (existsSync(target)) {
      const info = await stat(target);
      if (!expectedSize || info.size === expectedSize) {
        skipped += 1;
        manifestFiles.push({ url, fileName, size: info.size });
        return;
      }
    }
    const response = await fetchWithRetry(`${source}${url}`);
    const buffer = Buffer.from(await response.arrayBuffer());
    if (expectedSize && buffer.length !== expectedSize) {
      throw new Error(`size mismatch (expected ${expectedSize} bytes, got ${buffer.length})`);
    }
    const temp = `${target}.part`;
    await writeFile(temp, buffer);
    await rename(temp, target);
    downloaded += 1;
    manifestFiles.push({ url, fileName, size: buffer.length });
    process.stdout.write(`  got ${fileName} (${(buffer.length / 1048576).toFixed(2)} MB)\n`);
  } catch (error) {
    failed += 1;
    console.error(`  FAILED ${url}: ${error.message}`);
    await rm(`${target}.part`, { force: true });
  }
});

if (failed > 0) {
  throw new Error(`${failed} media file(s) could not be downloaded. The snapshot was not updated.`);
}

await writeFile(path.join(outDir, 'cms.json'), `${cmsRaw.trim()}\n`);

manifestFiles.sort((a, b) => a.fileName.localeCompare(b.fileName));
const totalBytes = manifestFiles.reduce((sum, item) => sum + item.size, 0);
const manifest = {
  source,
  savedAtIso: new Date().toISOString(),
  cmsSha256: createHash('sha256').update(cmsRaw.trim()).digest('hex'),
  counts: {
    products: cms.products.length,
    sections: Array.isArray(cms.sections) ? cms.sections.length : 0,
    categories: Array.isArray(cms.categories) ? cms.categories.length : 0,
    media: manifestFiles.length,
  },
  totalBytes,
  files: manifestFiles,
};
await writeFile(path.join(outDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);

const missingBundled = [...bundledRefs].filter(([, file]) => !existsSync(file)).map(([url]) => url);
console.log(`\nSaved CMS data: ${manifest.counts.products} products, ${manifest.counts.sections} sections, ${manifest.counts.categories} categories, ${manifest.counts.media} media entries.`);
console.log(`Media files: ${downloaded} downloaded, ${skipped} already up to date, total ${(totalBytes / 1048576).toFixed(1)} MB.`);
console.log(`Snapshot folder: ${outDir}`);
if (missingBundled.length > 0) {
  console.warn(`Warning: ${missingBundled.length} bundled asset(s) referenced by the data are missing locally:\n  ${missingBundled.join('\n  ')}`);
} else {
  console.log(`Bundled assets referenced by the data (${bundledRefs.size} images/videos in src/assets and public/video) exist in the project.`);
}
