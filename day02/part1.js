// Advent of Code 2026, Day 2, Part 1
// https://adventofcode.com/2026/day/2

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');
const STARTING_COLOR = 'r';

// The colors sit on a wheel in this order. Travelling means stepping forward
// round it, and staying on the same color is a full lap of 6.
const WHEEL = 'roygbv';
const distance = (from, to) =>
  ((WHEEL.indexOf(to) - WHEEL.indexOf(from) + 5) % 6) + 1;

function solve() {
  let at = STARTING_COLOR;
  let total = 0;

  for (const color of input) {
    total += distance(at, color);
    at = color;
  }

  return total;
}

console.log('Part 1:', solve());
