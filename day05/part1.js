// Advent of Code 2026, Day 5, Part 1
// https://adventofcode.com/2026/day/5

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');

const MAX_PRESSES = 3;

// Turns a button's label, such as "*9" or "1->9", into what it does to the
// number on the display.
function makeButton(label) {
  if (/^\d+$/.test(label)) return a => Number(`${a}${label}`); // typing digits; "0" then "4" is 4
  if (label.startsWith('*')) {
    const factor = Number(label.slice(1));
    return a => a * factor;
  }
  if (label.startsWith('/')) {
    const divisor = Number(label.slice(1));
    return a => Math.floor(a / divisor);
  }
  const swap = /^(\d)->(\d)$/.exec(label);
  if (swap) {
    const [, from, to] = swap;
    return a => Number(String(a).replaceAll(from, to));
  }
  if (label === 'oct') return a => Number(a.toString(8));
  if (label === 'bksp') return a => Math.floor(a / 10);
  throw new Error(`Unknown button: [${label}]`);
}

const availableButtons = Object.fromEntries(
  lines.flatMap(line => [...line.matchAll(/\[([^\]]+)\]/g)]).map(([, label]) => [label, makeButton(label)])
);
const buttons = Object.values(availableButtons);

// Every number reachable in at most maxPresses presses. Each round only
// presses buttons on numbers that are new: a number seen earlier was already
// explored from an earlier round, with more presses left.
function pressButtons(start, maxPresses) {
  const results = new Set([start]);
  let newest = [start];

  for (let press = 1; press <= maxPresses; press++) {
    const next = [];
    for (const curr of newest) {
      for (const button of buttons) {
        const result = button(curr);
        if (!results.has(result)) {
          results.add(result);
          next.push(result);
        }
      }
    }
    newest = next;
  }

  return results;
}

function solve() {
  let sum = 0;
  for (const a of pressButtons(0, MAX_PRESSES)) sum += a;
  return sum;
}

console.log('Part 1:', solve());
