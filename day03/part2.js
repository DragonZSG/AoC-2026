// Advent of Code 2026, Day 3, Part 2
// https://adventofcode.com/2026/day/3#part2

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');

const TREE = '#';
const isTree = (row, col) => lines[row]?.[col] === TREE;

const trees = [];
for (let row = 0; row < lines.length; row++) {
  for (let col = 0; col < lines[row].length; col++) {
    if (isTree(row, col)) trees.push([row, col]);
  }
}

// Count squares at any rotation. Any two trees could be one side of a square.
// Turning that side 90 degrees, from (rowStep, colStep) to (colStep, -rowStep),
// gives the offset from both trees to the other two corners.
//
// Going round a square in the direction of that turn, each of its four sides
// is a matching pair, so every square is found four times.
function solve() {
  let sightings = 0;

  for (const [row1, col1] of trees) {
    for (const [row2, col2] of trees) {
      const rowStep = row2 - row1;
      const colStep = col2 - col1;
      if (rowStep === 0 && colStep === 0) continue; // the same tree twice

      if (isTree(row2 + colStep, col2 - rowStep) && isTree(row1 + colStep, col1 - rowStep)) {
        sightings++;
      }
    }
  }

  return sightings / 4;
}

console.log('Part 2:', solve());
