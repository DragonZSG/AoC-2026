// Advent of Code 2026, Day 4, Part 1
// https://adventofcode.com/2026/day/4

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');

function findSmallestRepeatingSubstring(string) {
  for (let l = 1; l <= string.length; l++) {
    const pattern = [];
    for (let i = 0; i < string.length; i++) {
      const char = string[i];
      if (i >= string.length - 1) {
        if (char === '?') return l;
        if (pattern[i % l] === undefined) return l;
        if (pattern[i % l] === char) return l;
        break;
      }
      if (char === '?') continue;
      if (pattern[i % l] === undefined) pattern[i % l] = char; 
      else if (pattern[i % l] !== char) break;
    }
  }
  return Infinity;
}

function solve() {
  let result = 0;
  for (const line of lines) {
    result += findSmallestRepeatingSubstring(line);
  }
  return result;
}

console.log('Part 1:', solve());
