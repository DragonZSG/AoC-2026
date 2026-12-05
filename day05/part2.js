// Advent of Code 2026, Day 5, Part 2
// https://adventofcode.com/2026/day/5#part2

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');

const MAX_NUMBER = 9999; // a press does nothing if it would need a fifth digit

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

// Every number reachable with unlimited presses. Each number is explored once,
// the first time it is reached; reaching it again can't lead anywhere new.
// A to-do list replaces recursion, so the search can't run out of call stack.
function pressButtons(start) {
  const results = new Set([start]);
  const toExplore = [start];

  while (toExplore.length > 0) {
    const curr = toExplore.pop();
    for (const button of buttons) {
      const result = button(curr);
      if (result > MAX_NUMBER || results.has(result)) continue;
      results.add(result);
      toExplore.push(result);
    }
  }

  return results;
}

function solve() {
  let sum = 0;
  for (const a of pressButtons(0)) sum += a;
  return sum;
}

console.log('Part 2:', solve());
