// Advent of Code 2026, Day 1, Part 2
// https://adventofcode.com/2026/day/1#part2

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');

function solve() {
  
  //Find the tree most common IDs in an array of IDs
  const hash = new Hash();
  for (const line of lines) {
    hash.check(line);
  }
  const commons = hash.report();
  console.log(`Least Common ID: ${commons[0]}
Second Least Common ID: ${commons[1]}
Third Least Common ID: ${commons[2]}`);
  return hash.multiply();
}

class Hash {

  bottomThree = null;
  ids = {};

  check (id) {
    if (id in this.ids) {
      ++this.ids[id];
    } else {
      this.ids[id] = 1;
    }
  }

  report () {
    this.bottomThree = Object.entries(this.ids).sort((a,b) => a[1] - b[1]).slice(0, 3).map(e => e[0]);
    return [this.bottomThree[0], this.bottomThree[1], this.bottomThree[2]];
  }
  
  multiply () {
    return Number(this.bottomThree[0]) * Number(this.bottomThree[1]) * Number(this.bottomThree[2]);
  }

}

console.log('Part 2:', solve());
