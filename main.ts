import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const needsQuote = /[",\n\r]/;

function csvField(s) {
  if (!needsQuote.test(s)) return s;
  return '"' + s.replaceAll('"', '""') + '"';
}

function cellText(v) {
  const t = typeof v;
  if (t === 'string') return csvField(v);
  if (v === null) return '';
  if (t === 'object') return csvField(JSON.stringify(v)); // array
  return String(v); // number or boolean, same text as JSON.stringify
}

const file = readdirSync(inDir).find((f) => f.endsWith('.in'));
const rows = JSON.parse(readFileSync(join(inDir, file), 'utf8'));

// Each column gets a provisional index when first seen, so a row's entries
// hold small integers instead of names; after sorting, one integer remap
// array translates provisional indexes to final column positions. The
// null-prototype object keeps keys like __proto__ and constructor safe.
const colOf = Object.create(null);
const names = [];
const flatRows = [];

function walk(obj, prefix, entries) {
  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    const name = prefix === '' ? key : prefix + '.' + key;
    const v = obj[key];
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      walk(v, name, entries);
    } else {
      let idx = colOf[name];
      if (idx === undefined) {
        idx = names.length;
        colOf[name] = idx;
        names.push(name);
      }
      entries.push(idx, cellText(v));
    }
  }
}

for (let r = 0; r < rows.length; r++) {
  const entries = [];
  walk(rows[r], '', entries);
  flatRows.push(entries);
}

// Sort provisional indexes by their names in default string order
// (UTF-16 code units), exactly as names.sort() would order the names.
const order = names.map((_, i) => i);
order.sort((a, b) => (names[a] < names[b] ? -1 : names[a] > names[b] ? 1 : 0));
const remap = new Int32Array(names.length);
const header = new Array(names.length);
for (let i = 0; i < order.length; i++) {
  remap[order[i]] = i;
  header[i] = csvField(names[order[i]]);
}

const nCols = names.length;
const parts = new Array(flatRows.length + 1);
parts[0] = header.join(',');
for (let r = 0; r < flatRows.length; r++) {
  const cells = new Array(nCols).fill('');
  const entries = flatRows[r];
  for (let i = 0; i < entries.length; i += 2) {
    cells[remap[entries[i]]] = entries[i + 1];
  }
  parts[r + 1] = cells.join(',');
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, file.slice(0, -3) + '.out'), parts.join('\n') + '\n');
