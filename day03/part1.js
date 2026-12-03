// Advent of Code 2026, Day 3, Part 1
// https://adventofcode.com/2026/day/3

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');

const TREE = '#';
const isTree = (row, col) => lines[row]?.[col] === TREE;

// Count grid-aligned squares. Any two trees in the same row could be the top
// edge of a square. The gap between them is the side length, so the bottom
// corners sit that far below.
function solve() {
  let squares = 0;

  for (let row = 0; row < lines.length; row++) {
    const treeColumns = [...lines[row]].flatMap((spot, col) => (spot === TREE ? [col] : []));

    for (let left = 0; left < treeColumns.length; left++) {
      for (let right = left + 1; right < treeColumns.length; right++) {
        const leftCol = treeColumns[left];
        const rightCol = treeColumns[right];
        const sideLength = rightCol - leftCol;
        const bottomRow = row + sideLength;

        if (isTree(bottomRow, leftCol) && isTree(bottomRow, rightCol)) squares++;
      }
    }
  }

  return squares;
}

console.log('Part 1:', solve());
