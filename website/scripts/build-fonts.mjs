#!/usr/bin/env node
// Builds self-hosted CJK font subsets (Noto Serif SC + Noto Sans SC, weights 400 & 500)
// scoped to the exact characters used across the site, keeping initial loads fast while
// eliminating harsh Windows fallback (Microsoft YaHei) and weight mismatches.
import {readFileSync, readdirSync, mkdirSync, writeFileSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import subsetFont from 'subset-font';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const out = resolve(root, 'public/fonts');
mkdirSync(out, {recursive: true});

const SOURCES = {
  serif400: require.resolve('@expo-google-fonts/noto-serif-sc/400Regular/NotoSerifSC_400Regular.ttf'),
  serif500: require.resolve('@expo-google-fonts/noto-serif-sc/500Medium/NotoSerifSC_500Medium.ttf'),
  serif600: require.resolve('@expo-google-fonts/noto-serif-sc/600SemiBold/NotoSerifSC_600SemiBold.ttf'),
  sans400: require.resolve('@expo-google-fonts/noto-sans-sc/400Regular/NotoSansSC_400Regular.ttf'),
  sans500: require.resolve('@expo-google-fonts/noto-sans-sc/500Medium/NotoSansSC_500Medium.ttf'),
  sans600: require.resolve('@expo-google-fonts/noto-sans-sc/600SemiBold/NotoSansSC_600SemiBold.ttf'),
};

const read = file => readFileSync(file, 'utf8');
const walk = (dir, filter) => readdirSync(dir, {withFileTypes: true}).flatMap(entry => {
  const path = resolve(dir, entry.name);
  return entry.isDirectory() ? walk(path, filter) : filter(entry.name) ? [path] : [];
});

const showcase = resolve(root, 'src/lib/showcase.js');
const reading = resolve(root, 'src/lib/reading.js');
const extraOnly = new Set([showcase, reading]);
const coreTexts = [];
const extraTexts = [read(showcase), read(reading)];

for (const file of walk(resolve(root, 'src'), name => /\.(jsx?|json)$/.test(name) && !/^(Admin|Workbench)\.jsx$/.test(name) && !name.startsWith('generated-'))) {
  if (!extraOnly.has(file)) coreTexts.push(read(file));
}
for (const file of walk(resolve(root, 'content'), name => /\.(json|md)$/.test(name))) {
  const text = read(file);
  if (file.endsWith('.md')) {
    coreTexts.push(text.split('\n').filter(line => /^#{1,6}\s/.test(line) || /^\s*>/.test(line)).join('\n'));
    extraTexts.push(text);
  } else {
    coreTexts.push(text);
  }
}

const isCjk = char => /[　-〿㐀-鿿＀-￯‐-⁯]/u.test(char);
const coreSet = new Set();
for (const char of coreTexts.join('')) if (isCjk(char)) coreSet.add(char);
for (const ch of '·×→←’‘“”§—…《》「」【】、，。：；？！（）') coreSet.add(ch);

const extraChars = [...new Set(extraTexts.join(''))].filter(char => isCjk(char) && !coreSet.has(char)).sort();
const coreCjk = [...coreSet].sort().join('');

let ascii = '';
for (let code = 32; code < 127; code++) ascii += String.fromCharCode(code);
const coreSerifChars = ascii + coreCjk;

function toUnicodeRange(chars) {
  const ranges = [];
  for (const code of chars.map(char => char.codePointAt(0)).sort((a, b) => a - b)) {
    const last = ranges.at(-1);
    if (last && code <= last[1] + 1) last[1] = Math.max(last[1], code);
    else ranges.push([code, code]);
  }
  const hex = code => code.toString(16).toUpperCase();
  return ranges.map(([a, b]) => (a === b ? `U+${hex(a)}` : `U+${hex(a)}-${hex(b)}`)).join(', ');
}

const extraRange = extraChars.length ? toUnicodeRange(extraChars) : '';
const cjkCoreRange = toUnicodeRange([...coreSet]);

const jobs = [
  {family: 'm0 Serif', weight: 400, file: 'm0-serif-400.woff2', source: SOURCES.serif400, chars: coreCjk, range: cjkCoreRange},
  {family: 'm0 Serif', weight: 500, file: 'm0-serif-500.woff2', source: SOURCES.serif500, chars: coreCjk, range: cjkCoreRange},
  {family: 'm0 Serif', weight: 600, file: 'm0-serif-600.woff2', source: SOURCES.serif600, chars: coreCjk, range: cjkCoreRange},
  {family: 'm0 Sans', weight: 400, file: 'm0-sans-400.woff2', source: SOURCES.sans400, chars: coreCjk, range: cjkCoreRange},
  {family: 'm0 Sans', weight: 500, file: 'm0-sans-500.woff2', source: SOURCES.sans500, chars: coreCjk, range: cjkCoreRange},
  {family: 'm0 Sans', weight: 600, file: 'm0-sans-600.woff2', source: SOURCES.sans600, chars: coreCjk, range: cjkCoreRange},
];

if (extraChars.length) {
  const extraStr = extraChars.join('');
  jobs.push(
    {family: 'm0 Serif', weight: 400, file: 'm0-serif-400-extra.woff2', source: SOURCES.serif400, chars: extraStr, range: extraRange},
    {family: 'm0 Serif', weight: 500, file: 'm0-serif-500-extra.woff2', source: SOURCES.serif500, chars: extraStr, range: extraRange},
    {family: 'm0 Serif', weight: 600, file: 'm0-serif-600-extra.woff2', source: SOURCES.serif600, chars: extraStr, range: extraRange},
    {family: 'm0 Sans', weight: 400, file: 'm0-sans-400-extra.woff2', source: SOURCES.sans400, chars: extraStr, range: extraRange},
    {family: 'm0 Sans', weight: 500, file: 'm0-sans-500-extra.woff2', source: SOURCES.sans500, chars: extraStr, range: extraRange},
    {family: 'm0 Sans', weight: 600, file: 'm0-sans-600-extra.woff2', source: SOURCES.sans600, chars: extraStr, range: extraRange},
  );
}

const buffers = new Map();
const getSource = path => {
  if (!buffers.has(path)) buffers.set(path, readFileSync(path));
  return buffers.get(path);
};

let css = '/* Generated by scripts/build-fonts.mjs. */\n';
for (const job of jobs) {
  const data = await subsetFont(getSource(job.source), job.chars, {targetFormat: 'woff2'});
  writeFileSync(resolve(out, job.file), data);
  css += `@font-face {\n  font-family: "${job.family}";\n  src: url("/fonts/${job.file}") format("woff2");\n  font-weight: ${job.weight};\n  font-style: normal;\n  font-display: swap;\n${job.range ? `  unicode-range: ${job.range};\n` : ''}}\n`;
  console.log(`Built ${job.file}: ${[...new Set(job.chars)].length} chars, ${(data.length / 1024).toFixed(1)} KB.`);
}

writeFileSync(resolve(root, 'src/styles/generated-serif-extra.css'), css);
