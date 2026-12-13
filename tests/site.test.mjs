import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const js = readFileSync(join(root, 'script.js'), 'utf8');
const css = readFileSync(join(root, 'style.css'), 'utf8');
const decode = (s) => s.replace(/&amp;/g, '&');

const COMPASS = {
  whatsapp: '94763651998',
  email: 'info@compassdigital.space',
  phone: '+94 76 365 1998',
  address: 'Colombo, Sri Lanka',
};

test('one h1', () => {
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
});

test('title and description lengths', () => {
  const title = decode(html.match(/<title>([^<]+)<\/title>/)[1]);
  assert.ok(title.length >= 30 && title.length <= 60, `title is ${title.length} chars`);
  const desc = decode(html.match(/<meta name="description" content="([^"]+)"/)[1]);
  assert.ok(desc.length >= 120 && desc.length <= 160, `description is ${desc.length} chars`);
});

test('canonical matches og:url', () => {
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)[1];
  const og = html.match(/<meta property="og:url" content="([^"]+)"/)[1];
  assert.equal(canonical, og);
  assert.match(html, /<meta property="og:image" content="https:\/\/[^"]+\/assets\/og\.jpg"/);
});

test('every img has alt, width and height', () => {
  const imgs = html.match(/<img\b[^>]*>/g) || [];
  assert.ok(imgs.length > 10);
  for (const tag of imgs) {
    assert.match(tag, /\balt="/, tag.slice(0, 80));
    assert.match(tag, /\bwidth="\d+"/, tag.slice(0, 80));
    assert.match(tag, /\bheight="\d+"/, tag.slice(0, 80));
  }
});

test('local asset paths exist', () => {
  const refs = [...html.matchAll(/(?:src|href)="([^"#:]+?)(?:\?[^"]*)?"/g)].map((m) => m[1]).filter((p) => p && !p.startsWith('//'));
  const mapped = [...html.matchAll(/"three":"\.\/([^"]+)"/g)].map((m) => m[1]);
  const fontUrls = [...css.matchAll(/url\("([^")]+)"\)/g)].map((m) => m[1]).filter((p) => !p.startsWith('data:'));
  for (const p of [...refs, ...mapped, ...fontUrls, 'assets/og.jpg', 'robots.txt', 'sitemap.xml']) {
    assert.ok(existsSync(join(root, p)), `missing ${p}`);
  }
});

test('no placeholders or invented contacts', () => {
  for (const [name, text] of [['index.html', html], ['script.js', js]]) {
    assert.doesNotMatch(text, /\bTODO\b|lorem ipsum|\[X\]/i, name);
    const mails = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) || [];
    for (const m of mails) assert.equal(m, COMPASS.email, `${name}: ${m}`);
    const was = [...text.matchAll(/wa\.me\/(\d+)/g)].map((m) => m[1]);
    for (const w of was) assert.equal(w, COMPASS.whatsapp, name);
    const tels = [...text.matchAll(/tel:([+\d]+)/g)].map((m) => m[1]);
    for (const t of tels) assert.equal(t, '+94763651998', name);
  }
  assert.match(js, new RegExp(`whatsapp: '${COMPASS.whatsapp}'`));
  assert.match(js, new RegExp(`email: '${COMPASS.email.replace('.', '\\.')}'`));
  assert.match(js, new RegExp(`phone: '\\${COMPASS.phone}'`));
  assert.match(js, new RegExp(`address: '${COMPASS.address}'`));
});

test('no reviews, ratings or testimonials', () => {
  assert.doesNotMatch(html, /testimonial|aggregateRating|"review"|★/i);
});

test('JSON-LD parses and says it is a concept', () => {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.equal(blocks.length, 1);
  const data = JSON.parse(blocks[0][1]);
  const org = data['@graph'].find((n) => n['@type'] === 'Organization');
  assert.match(org.description, /fictional/i);
  assert.ok(!('address' in org) && !('telephone' in org));
});

test('3D start call comes after every top-level const', () => {
  const lines = js.split('\n');
  const lastConst = Math.max(...lines.map((l, i) => (/^const\s/.test(l) ? i : -1)));
  const startCall = lines.findIndex((l) => /^start\(\);\s*$/.test(l));
  assert.ok(startCall > lastConst, 'start() must be called after the last const');
  assert.equal(lines.slice(startCall + 1).filter((l) => l.trim()).length, 0, 'start() is the last line');
  assert.match(js, /function start\(\)[\s\S]*start3D\(\)/);
});

test('page differs from the shared pattern: bottom dock and table picker', () => {
  assert.match(html, /class="dock"/);
  assert.equal((html.match(/class="tbl\b/g) || []).length, 10);
  assert.match(css, /\.dock-wrap\s*\{[^}]*bottom:/);
});
