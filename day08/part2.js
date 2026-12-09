// Advent of Code 2026, Day 8, Part 2
// https://adventofcode.com/2026/day/8#part2

const seed = 'jshtfdmc';
const NEW_SECURITY_PROTOCOL = 100000000000000;
const passwordStart = 1345 + NEW_SECURITY_PROTOCOL;
const passwordLength = 16;
const MIN_STRING_LENGTH = passwordStart + passwordLength;
let currentString = '';
let currentLength = currentString.length;

function solve() {
  for (let i = passwordStart; i < MIN_STRING_LENGTH; i++) {
    let position = i;
    while (position > seed.length) {
      const round = Math.floor((Math.floor(Math.sqrt((position - (seed.length + 1)) * 8 + 1)) - 1) / 2) + 1;
      const prevLength = ((round * (round - 1)) / 2) + seed.length;
      const offset = position - prevLength;
      position = (2 * round) - offset;
    }
    currentString += seed[position - 1];
  }
  return currentString;
}
console.log('Part 2:', solve());
