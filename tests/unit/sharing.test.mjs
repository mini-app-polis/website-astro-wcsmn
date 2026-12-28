// The icons, share image and manifest the head names are in public/. Runs on
// Node (`npm run test:unit`).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const head = readFileSync(new URL('src/layouts/Base.astro', root), 'utf8');
const manifest = JSON.parse(readFileSync(new URL('public/site.webmanifest', root), 'utf8'));

test('every icon and share image named is in public/', () => {
  const files = [
    ...[...head.matchAll(/<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*href="([^"]+)"/g)].map((m) => m[1]),
    head.match(/ogImage = new URL\('([^']+)'/)[1],
    ...manifest.icons.map((icon) => icon.src),
  ];
  assert.ok(files.length >= 6, String(files));
  for (const file of files) assert.ok(existsSync(new URL(`public${file}`, root)), file);
});
