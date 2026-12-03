// Advent of Code 2026, Day 2, Part 2
// https://adventofcode.com/2026/day/2#part2

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');

// The colors sit on a wheel in this order, and the journey starts on the
// first one. Staying on a color is a full lap of 6, the longest step there is.
const WHEEL = 'roygbv';

// How far backwards round the wheel a color is from the start.
const stepsBack = (color) => (6 - WHEEL.indexOf(color)) % 6;

function solve() {
  // Every step is worth 6 unless the color changes, and a change that goes
  // k steps backwards loses k. Visiting every color means getting at least
  // as far back as the furthest one, and walking steadily backwards loses
  // exactly that much.
  const furthest = Math.max(...[...new Set(input)].map(stepsBack));
  return 6 * input.length - furthest;
}

console.log('Part 2:', solve());
