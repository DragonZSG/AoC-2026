// Advent of Code 2026, Day 4, Part 1
// https://adventofcode.com/2026/day/4

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');

const UNKNOWN = '?';

// Whether repeating a pattern of length l, cut off at the end, could produce
// the string. A '?' can be any color, so it never rules a length out. Every
// known color must agree with the others that land on the same place in the
// pattern, which is position i % l.
function fitsPattern(string, l) {
  const pattern = new Array(l);
  for (let i = 0; i < string.length; i++) {
    const char = string[i];
    if (char === UNKNOWN) continue;
    const slot = i % l;
    if (pattern[slot] === undefined) pattern[slot] = char;
    else if (pattern[slot] !== char) return false;
  }
  return true;
}

// The whole string always fits as its own pattern, so that is the fallback.
function findSmallestRepeatingSubstring(string) {
  for (let l = 1; l < string.length; l++) {
    if (fitsPattern(string, l)) return l;
  }
  return string.length;
}

function solve() {
  let result = 0;
  for (const line of lines) {
    result += findSmallestRepeatingSubstring(line);
  }
  return result;
}

console.log('Part 1:', solve());
