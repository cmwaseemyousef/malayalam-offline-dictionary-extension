/**
 * Converts olam-enml.csv (tab-separated) into a compact, fast-loading dictionary.json
 * keyed by normalized lowercase English words/phrases.
 *
 * Usage: node build-dictionary.js
 */

const fs = require('fs');
const path = require('path');

const INPUT_PATH = path.join(__dirname, 'olam-enml.csv');
const OUTPUT_PATH = path.join(__dirname, 'dictionary.json');

function unquoteField(value) {
  let s = (value || '').trim();
  if (s.length >= 2 && s.startsWith('"') && s.endsWith('"')) {
    s = s.slice(1, -1).replace(/""/g, '"');
  }
  return s.trim();
}

function normalizeKey(word) {
  return unquoteField(word)
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function main() {
  if (!fs.existsSync(INPUT_PATH)) {
    console.error(`Input file not found: ${INPUT_PATH}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(INPUT_PATH, 'utf8');
  const lines = raw.split(/\r?\n/);

  const dictionary = Object.create(null);
  let rowCount = 0;
  let definitionCount = 0;
  let skippedRows = 0;

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line || !line.trim()) continue;

    const parts = line.split('\t');
    if (parts.length < 4) {
      skippedRows++;
      continue;
    }

    const key = normalizeKey(parts[1]);
    const rawPos = (parts[2] || '').trim();
    const pos = rawPos === '-' ? '' : rawPos;
    const def = unquoteField(parts.slice(3).join('\t'));

    if (!key || !def) {
      skippedRows++;
      continue;
    }

    rowCount++;

    if (!dictionary[key]) {
      dictionary[key] = Object.create(null);
    }
    if (!dictionary[key][pos]) {
      dictionary[key][pos] = [];
    }
    if (!dictionary[key][pos].includes(def)) {
      dictionary[key][pos].push(def);
      definitionCount++;
    }
  }

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(dictionary), 'utf8');
  const sizeMB = (fs.statSync(OUTPUT_PATH).size / (1024 * 1024)).toFixed(2);
  console.log(
    `Generated dictionary.json (${sizeMB} MB): ` +
    `${Object.keys(dictionary).length} unique entries, ` +
    `${definitionCount} definitions from ${rowCount} rows (skipped ${skippedRows}).`
  );
}

main();
