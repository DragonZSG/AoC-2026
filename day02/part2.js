// Advent of Code 2026, Day 2, Part 2
// https://adventofcode.com/2026/day/2#part2

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const STARTING_COLOR = "r";
const distances = {
  r: {
    r: 6,
    o: 1,
    y: 2,
    g: 3,
    b: 4,
    v: 5
  },
  o: {
    r: 5,
    o: 6,
    y: 1,
    g: 2,
    b: 3,
    v: 4
  },
  y: {
    r: 4,
    o: 5,
    y: 6,
    g: 1,
    b: 2,
    v: 3
  },
  g: {
    r: 3,
    o: 4,
    y: 5,
    g: 6,
    b: 1,
    v: 2
  },
  b: {
    r: 2,
    o: 3,
    y: 4,
    g: 5,
    b: 6,
    v: 1
  },
  v: {
    r: 1,
    o: 2,
    y: 3,
    g: 4,
    b: 5,
    v: 6
  },
};

let distanceTraveled = 0;
let previousLetter = STARTING_COLOR;

function travel(program) {
  
  for (let letter of program) {
    const distance = distances[previousLetter][letter];
    console.log(
      `Ariving at ${previousLetter} ->
Next destination is ${letter} ->
Distance is ${distance} ->
Type of distance value is ${typeof distance} ->
Travelling...`
    );
    distanceTraveled += distance;
    previousLetter = letter;
  }

  return distanceTraveled;
}

function sort(array) {
  const map = {};
  for (let letter of array) {
    if (letter in map) {
      map[letter] += 1;
    } else {
      map[letter] = 1;
    }
  }
  let result = '';
  const order = 'rvbgyo';
  for (let letter of order) {
    result += letter.repeat(map[letter] ?? 0);
  }
  console.log(`Sorted program is: ${result}`);
  return result;
}

function solve() {
  const prog = sort(input);
  return travel(prog);
}

console.log('Part 2:', solve());
