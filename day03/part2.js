// Advent of Code 2026, Day 3, Part 2
// https://adventofcode.com/2026/day/3#part2

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');
const numRows = lines.length;
const numColumns = lines[0].length;

let stepSize = Math.min(numRows, numColumns) - 1;

function validateInput() {
  return lines.every(row => row.length === numColumns);
}

function validateCoords(startIndex, startRow, stepSize) {
  return startIndex + stepSize < numColumns && startRow + stepSize < numRows;
}

function checkSquare(startIndex, startRow, stepSize) {
  const endIndex = startIndex + stepSize;
  const endRow = startRow + stepSize;
  if (!validateCoords(startIndex, startRow, stepSize)) throw new Error('coords out of bounds');
  let count = 0;
  const maxRot = stepSize - 1;
  let rot = 0;
  while (rot <= maxRot) {
    const topLeft = lines[startRow][startIndex + rot] === '#';
    const topRight = lines[startRow + rot][endIndex] === '#';
    const bottomLeft = lines[endRow - rot][startIndex] === '#';
    const bottomRight = lines[endRow][endIndex - rot] === '#';
    if (topLeft && topRight && bottomLeft && bottomRight) count ++;
    rot++;
  }
  return count;
}

function solve() {
  if (!validateInput()) throw new Error('Input rows are not the same length');
  let count = 0;
  while (stepSize >= 1) {
    for (let i = 0; i + stepSize < numColumns; i++) {
      for (let r = 0; r + stepSize < numRows; r++) {
        count += checkSquare(i, r, stepSize);
      }
    }
    stepSize--;
  }
  return count;
}

console.log('Part 2:', solve());
