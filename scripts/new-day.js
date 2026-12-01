// Creates the folder for a day from the files in template/.
//
//   npm run new       the day after the highest one that exists
//   npm run new 7     a specific day

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const templateDir = join(root, 'template');

function fail(message) {
  console.error(message);
  process.exit(1);
}

function nextDay() {
  const days = readdirSync(root)
    .map((name) => /^day(\d{2})$/.exec(name))
    .filter(Boolean)
    .map((match) => Number(match[1]));
  return Math.max(0, ...days) + 1;
}

const arg = process.argv[2];
if (arg !== undefined && !/^\d{1,2}$/.test(arg)) {
  fail(`"${arg}" is not a day number. Usage: npm run new [day]`);
}

const day = arg === undefined ? nextDay() : Number(arg);
if (day < 1 || day > 99) fail(`Day must be between 1 and 99, got ${day}.`);

const name = `day${String(day).padStart(2, '0')}`;
const dir = join(root, name);
if (existsSync(dir)) fail(`${name}/ already exists, so nothing was changed.`);

mkdirSync(dir);
for (const file of readdirSync(templateDir)) {
  const text = readFileSync(join(templateDir, file), 'utf8');
  writeFileSync(join(dir, file), text.replaceAll('__DAY__', String(day)));
}
writeFileSync(join(dir, 'input.md'), '');

console.log(`Created ${name}/

  1. Paste your input into ${name}/input.md
     https://adventofcode.com/2026/day/${day}/input
  2. node ${name}/part1.js
  3. node ${name}/part2.js`);
