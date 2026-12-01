// Advent of Code 2026, Day 1, Part 1
// https://adventofcode.com/2026/day/1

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
  console.log(`Most Common ID: ${commons[0]}
Second Most Common ID: ${commons[1]}
Third Most Common ID: ${commons[2]}`);
  return hash.multiply();
}

class Hash {

  first = [0, 0];
  second = [0, 0];
  third = [0, 0];
  ids = {};

  check (id) {
    if (id in this.ids) {
      const appearances = ++this.ids[id];
      if (id == this.first[0]) {
        this.first[1] = appearances;
      } else if (id == this.second[0]) {
        this.second[1] = appearances;
      } else if (id == this.third [0]) {
        this.third[1] = appearances;
      } else if (appearances > this.first[1]) {
        this.third = [...this.second];
        this.second = [...this.first];
        this.first = [id, appearances];
      } else if (appearances > this.second[1]) {
        this.third = [...this.second];
        this.second = [id, appearances];
      } else if (appearances > this.third[1]) {
        this.third = [id, appearances];
      }
    } else {
      this.ids[id] = 1;
    }
  }

  report () {
    return [this.first[0], this.second[0], this.third[0]];
  }
  
  multiply () {
    return Number(this.first[0]) * Number(this.second[0]) * Number(this.third[0]);
  }

}

console.log('Part 1:', solve());
