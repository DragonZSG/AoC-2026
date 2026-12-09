// Advent of Code 2026, Day 8, Part 1
// https://adventofcode.com/2026/day/8

import { readInput } from '../lib/input.js';

const seed = 'jshtfdmc';
const passwordStart = 1345;
const passwordLength = 16;
const MIN_STRING_LENGTH = passwordStart + passwordLength;
let currentString = seed;
let currentLength = seed.length;

function addToString(num) {
  const sub = currentString.slice(num - 1, num * 2 - 1);
  currentString = currentString.concat([...sub].reverse().join(''));
  return currentString;
}

function solve() {
  let i = 1;
  while (currentString.length < MIN_STRING_LENGTH) {
    addToString(i++);
  }
  return currentString.slice(passwordStart - 1, MIN_STRING_LENGTH - 1);
}

console.log('Part 1:', solve());
