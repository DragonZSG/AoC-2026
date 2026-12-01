import { readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

/**
 * Reads the puzzle input that sits next to a solution file.
 *
 * Pass `import.meta.dirname` so the input is found relative to the solution
 * file itself, not the folder the command happened to be run from.
 *
 * The file is treated as plain text, not parsed as markdown. Windows line
 * endings become `\n` and trailing blank lines are dropped. Everything else,
 * including leading whitespace, is returned untouched.
 *
 * @param {string} dir Folder containing `input.md`.
 * @returns {string} The puzzle input.
 */
export function readInput(dir) {
  
  const file = join(dir, 'input.md');
  const shown = relative(process.cwd(), file);

  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    fail(`No input found. Create ${shown} and paste your puzzle input into it.`);
  }

  const input = text
    .replace(/^﻿/, '') // byte order mark, which some Windows editors add
    .replace(/\r\n?/g, '\n')
    .replace(/\n+$/, '');

  if (input === '') fail(`${shown} is empty. Paste your puzzle input into it.`);
  return input;
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
