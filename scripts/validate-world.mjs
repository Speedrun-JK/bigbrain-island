#!/usr/bin/env node
// Validates world.json. Run: npm run validate  (also runs automatically before every build,
// so a broken world.json fails the Vercel deploy and the live site keeps the last good version).
import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const file = process.argv[2] ? resolve(process.argv[2]) : join(root, 'world.json');

const { KITS } = await import('../src/kits/registry.js');
const { PLOTS } = await import('../src/world/layout.js');
const { resolveWorld } = await import('../src/data/resolve.js');

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

let world;
try {
  world = JSON.parse(readFileSync(file, 'utf8'));
} catch (e) {
  console.error(`\n✖ ${file} is not valid JSON.\n  ${e.message}\n  Tip: look for a missing comma or an extra comma before } or ].\n`);
  process.exit(1);
}

const isInt = (v) => Number.isInteger(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isStr = (v) => typeof v === 'string' && v.trim().length > 0;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const HANDLE = /^@?[A-Za-z0-9._]{1,30}$/;

if (typeof world !== 'object' || Array.isArray(world) || !world) err('world.json', 'must be an object { channel, comingSoonPlots, reels }');
if (world.channel && world.channel.instagram && !/^https:\/\//.test(world.channel.instagram)) err('channel.instagram', 'must start with https://');
if (world.comingSoonPlots != null && !(isInt(world.comingSoonPlots) && world.comingSoonPlots >= 0 && world.comingSoonPlots <= 6))
  err('comingSoonPlots', 'must be a whole number from 0 to 6');
if (!Array.isArray(world.reels)) err('reels', 'must be a list [ ... ] (it can be empty)');

const seen = new Set();
let prev = 0;
(world.reels || []).forEach((r, ri) => {
  const at = `reels[${ri}]${r && r.number ? ` (Reel ${r.number})` : ''}`;
  if (typeof r !== 'object' || !r) return err(at, 'must be an object');
  if (!isInt(r.number) || r.number < 1) err(at, '"number" must be a whole number ≥ 1');
  else {
    if (seen.has(r.number)) err(at, `duplicate Reel number ${r.number}`);
    seen.add(r.number);
    if (r.number < prev) warn(at, 'Reels are not in order (fine, they get sorted, but easier to read in order)');
    prev = r.number;
  }
  if (!isStr(r.title)) err(at, '"title" is required');
  if (!DATE.test(r.date || '') || isNaN(new Date(r.date + 'T12:00:00'))) err(at, '"date" must look like 2026-10-31');
  if (!isInt(r.followersGained) || r.followersGained < 0) err(at, '"followersGained" must be a whole number ≥ 0');
  if (r.url && !/^https:\/\//.test(r.url)) err(at, '"url" must start with https:// (or be "")');
  if (r.sample != null && typeof r.sample !== 'boolean') err(at, '"sample" must be true or false');
  if (!Array.isArray(r.builds)) return err(at, '"builds" must be a list [ ... ] (can be empty)');

  const winners = r.builds.filter((b) => b && b.winningComment === true).length;
  if (winners > 1) warn(at, `${winners} builds are marked "winningComment": true; usually only one comment wins`);

  r.builds.forEach((b, bi) => {
    const bat = `${at} builds[${bi}]${b && b.name ? ` "${b.name}"` : ''}`;
    if (typeof b !== 'object' || !b) return err(bat, 'must be an object');
    if (!isStr(b.name)) err(bat, '"name" is required');
    if (!isStr(b.model)) err(bat, '"model" is required, e.g. "kit:monument" or "models/my-build.glb"');
    else if (b.model.startsWith('kit:')) {
      const id = b.model.slice(4);
      if (!KITS[id]) err(bat, `unknown kit "${id}". Available: ${Object.keys(KITS).join(', ')}`);
    } else {
      if (!/\.glb$/i.test(b.model)) err(bat, '"model" must be "kit:<id>" or a .glb file');
      const p = join(root, 'public', b.model.replace(/^\//, ''));
      if (!existsSync(p)) err(bat, `model file not found: public/${b.model.replace(/^\//, '')}`);
      else {
        const mb = statSync(p).size / 1e6;
        if (mb > 1.5) warn(bat, `${b.model} is ${mb.toFixed(1)} MB. Compress it (see README) to keep the site fast`);
      }
    }
    if (!isStr(b.owner) || !HANDLE.test(b.owner)) err(bat, '"owner" must be an Instagram username (letters, numbers, . and _)');
    if (!isInt(b.likes) || b.likes < 0) err(bat, '"likes" must be a whole number ≥ 0');
    if (typeof b.winningComment !== 'boolean') err(bat, '"winningComment" must be true or false');
    if (b.comment != null && typeof b.comment !== 'string') err(bat, '"comment" must be text');
    if (b.comment && b.comment.length > 200) warn(bat, '"comment" is long; it will be shown in full on the card');
    if (b.position != null && !(Array.isArray(b.position) && b.position.length === 3 && b.position.every(isNum)))
      err(bat, '"position" must be [x, y, z] numbers, or left out to use the next plot');
    if (Array.isArray(b.position) && Math.hypot(b.position[0], b.position[2]) > 17)
      warn(bat, '"position" is near or past the island edge');
    if (b.rotation != null && !isNum(b.rotation)) err(bat, '"rotation" must be a number (degrees)');
    if (b.scale != null && !(isNum(b.scale) && b.scale > 0 && b.scale <= 4)) err(bat, '"scale" must be a number between 0 and 4');
    if (b.options != null && (typeof b.options !== 'object' || Array.isArray(b.options))) err(bat, '"options" must be an object { ... }');
  });
});

let summary = '';
if (!errors.length) {
  const data = resolveWorld(world, PLOTS.length);
  data.warnings.forEach((w) => warnings.push(w));
  if (data.plotsLeft <= 3) warnings.push(`Only ${data.plotsLeft} free plots left on the path. Time to grow the island!`);
  const samples = (world.reels || []).filter((r) => r.sample).length;
  if (samples) warnings.push(`${samples} Reel(s) are still marked "sample": true. Delete them when your real Reels go in`);
  summary = `${data.reels.length} reels · ${data.landmarkCount} landmarks · ${data.plotsLeft}/${PLOTS.length} plots free · next build goes on plot ${PLOTS.length - data.plotsLeft + 1}`;
}

if (warnings.length) {
  console.warn(`\n⚠ ${warnings.length} warning(s):`);
  warnings.forEach((w) => console.warn('  - ' + w));
}
if (errors.length) {
  console.error(`\n✖ world.json has ${errors.length} error(s):`);
  errors.forEach((e) => console.error('  - ' + e));
  console.error('');
  process.exit(1);
}
console.log(`\n✔ world.json is valid. ${summary}\n`);
