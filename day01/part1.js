// Advent of Code 2026, Day 1, Part 1
// https://adventofcode.com/2026/day/1

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');
const ids = lines.map(Number);

function solve() {

  // Find the three most common IDs, reading each ID once.
  const counts = new Map();
  let top = []; // up to three [id, count] pairs, most common first

  for (const id of ids) {
    const count = (counts.get(id) ?? 0) + 1;
    counts.set(id, count);

    // Only the ID just read can change rank, so the new top three comes
    // from the old top three plus this ID.
    top = [...top.filter(([topId]) => topId !== id), [id, count]]
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3);
  }

  const commons = top.map(([id]) => id);
  console.log(`Most Common ID: ${commons[0]}
Second Most Common ID: ${commons[1]}
Third Most Common ID: ${commons[2]}`);
  return commons.reduce((product, id) => product * id, 1);
}

console.log('Part 1:', solve());
