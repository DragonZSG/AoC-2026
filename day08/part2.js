// Advent of Code 2026, Day 8, Part 2
// https://adventofcode.com/2026/day/8#part2

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');

const NEW_SECURITY_PROTOCOL = 100000000000000;

// "Seed: abcde", "Password start: 60", "Password length: 8"
const valueOf = name => lines.find(line => line.startsWith(`${name}: `)).slice(name.length + 2);
const seed = valueOf('Seed');
const passwordStart = Number(valueOf('Password start')) + NEW_SECURITY_PROTOCOL;
const passwordLength = Number(valueOf('Password length'));

// Letters added by steps 1 to n: 1 + 2 + ... + n.
const triangle = n => (n * (n + 1)) / 2;

// The step whose copied block contains this position (counting from 1).
// Step n's block ends at seed.length + triangle(n), so this is the smallest
// n reaching the position. At this size the square root can land one step
// off, so the loops make it exact. Every number stays below 2^53, where
// JavaScript's whole-number arithmetic is exact.
function findRound(position) {
  const added = position - seed.length;
  let round = Math.ceil((Math.sqrt(8 * added + 1) - 1) / 2);
  while (triangle(round - 1) >= added) round--;
  while (triangle(round) < added) round++;
  return round;
}

// Every letter after the seed is a copy of an earlier one, so follow the
// position back through the copies until it lands inside the seed. Step N
// copies positions N .. 2N - 1 in reverse, so the letter `offset` places into
// its block came from position 2N - offset. Each jump shrinks the position
// from about N²/2 to about 2N, so only a handful of jumps are needed.
function findLetter(position) {
  while (position > seed.length) {
    const round = findRound(position);
    const prevLength = seed.length + triangle(round - 1);
    const offset = position - prevLength;
    position = 2 * round - offset;
  }
  return seed[position - 1];
}

function solve() {
  let currentString = '';
  for (let position = passwordStart; position < passwordStart + passwordLength; position++) {
    currentString += findLetter(position);
  }
  return currentString;
}

console.log('Part 2:', solve());
