// Advent of Code 2026, Day 8, Part 1
// https://adventofcode.com/2026/day/8

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');

// "Seed: abcde", "Password start: 60", "Password length: 8"
const valueOf = name => lines.find(line => line.startsWith(`${name}: `)).slice(name.length + 2);
const seed = valueOf('Seed');
const passwordStart = Number(valueOf('Password start'));
const passwordLength = Number(valueOf('Password length'));

// Letters added by steps 1 to n: 1 + 2 + ... + n.
const triangle = n => (n * (n + 1)) / 2;

// The step whose copied block contains this position (counting from 1).
// Step n's block ends at seed.length + triangle(n), so this is the smallest
// n reaching the position. The square root gets within one; the loops make
// it exact.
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
// its block came from position 2N - offset.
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

console.log('Part 1:', solve());
