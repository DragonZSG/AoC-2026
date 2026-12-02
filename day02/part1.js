// Advent of Code 2026, Day 2, Part 1
// https://adventofcode.com/2026/day/2

import { readInput } from '../lib/input.js';

const program = readInput(import.meta.dirname);
const STARTING_COLOR = 'r';

// The colours sit on a wheel in this order. Travelling means stepping forward
// round it, and staying on the same colour is a full lap of 6.
const WHEEL = 'roygbv';
const distance = (from, to) =>
  ((WHEEL.indexOf(to) - WHEEL.indexOf(from) + 5) % 6) + 1;

function solve() {
  let at = STARTING_COLOR;
  let total = 0;

  for (const colour of program) {
    total += distance(at, colour);
    at = colour;
  }

  return total;
}

console.log('Part 1:', solve());
