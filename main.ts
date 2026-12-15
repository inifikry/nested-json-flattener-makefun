import { readFileSync, readdirSync, mkdirSync, openSync, writeSync, closeSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const files = readdirSync(inDir);
let inName = files[0];
for (let i = 0; i < files.length; i++) {
  if (files[i].endsWith('.in')) { inName = files[i]; break; }
}
const outName = inName.endsWith('.in') ? inName.slice(0, -3) + '.out' : inName + '.out';

const rows = JSON.parse(readFileSync(inDir + '/' + inName, 'utf8'));

// Column registry: dotted name -> column index. Null-prototype so keys
// like __proto__ and constructor are ordinary names.
const colIdx = Object.create(null);
const names = [];
const allPairs = [];

const NEEDS_QUOTE = /[",\n\r]/;

function esc(s) {
  if (NEEDS_QUOTE.test(s)) return '"' + s.replaceAll('"', '""') + '"';
  return s;
}

// A trie of key paths, so flattening a row never builds dotted strings:
// each node caches its full column name and (once known) column index.
// A dotted key {"a.b":1} and a nested path {"a":{"b":2}} are different
// trie nodes whose names collide in colIdx, so they share one column.
function newNode(name) {
  return { c: Object.create(null), idx: -1, name };
}
const root = newNode('');

function leafIdx(node) {
  let idx = colIdx[node.name];
  if (idx === undefined) {
    idx = names.length;
    colIdx[node.name] = idx;
    names.push(node.name);
  }
  node.idx = idx;
  return idx;
}

function walk(obj, node, pairs) {
  const children = node.c;
  for (const key in obj) {
    const v = obj[key];
    let child = children[key];
    if (child === undefined) {
      child = newNode(node.name === '' ? key : node.name + '.' + key);
      children[key] = child;
    }
    if (v !== null && typeof v === 'object') {
      if (Array.isArray(v)) {
        const s = JSON.stringify(v);
        // Two or more items always put a comma in the JSON text.
        const cell = v.length >= 2 ? '"' + s.replaceAll('"', '""') + '"' : esc(s);
        pairs.push(child.idx >= 0 ? child.idx : leafIdx(child), cell);
      } else {
        walk(v, child, pairs);
      }
    } else {
      let cell;
      if (v === null) cell = '';
      else if (typeof v === 'string') cell = esc(v);
      else cell = String(v);
      pairs.push(child.idx >= 0 ? child.idx : leafIdx(child), cell);
    }
  }
}

for (let r = 0; r < rows.length; r++) {
  const pairs = [];
  walk(rows[r], root, pairs);
  allPairs.push(pairs);
}

// Default sort is UTF-16 code-unit order, exactly as required.
const sorted = names.slice().sort();
const ncols = sorted.length;
const rank = new Int32Array(ncols);
for (let i = 0; i < ncols; i++) rank[colIdx[sorted[i]]] = i;

let fd;
try {
  fd = openSync(outDir + '/' + outName, 'w');
} catch (e) {
  if (e.code !== 'ENOENT') throw e;
  mkdirSync(outDir, { recursive: true });
  fd = openSync(outDir + '/' + outName, 'w');
}

let buf = '';
for (let i = 0; i < ncols; i++) {
  if (i > 0) buf += ',';
  buf += esc(sorted[i]);
}
buf += '\n';

// One reusable row array: join renders holes as empty cells.
const cells = new Array(ncols);
for (let r = 0; r < allPairs.length; r++) {
  const pairs = allPairs[r];
  for (let i = 0; i < pairs.length; i += 2) cells[rank[pairs[i]]] = pairs[i + 1];
  buf += cells.join(',') + '\n';
  for (let i = 0; i < pairs.length; i += 2) cells[rank[pairs[i]]] = undefined;
  if (buf.length > 1048576) { writeSync(fd, buf); buf = ''; }
}
if (buf.length > 0) writeSync(fd, buf);
closeSync(fd);
