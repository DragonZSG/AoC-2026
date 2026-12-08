// Advent of Code 2026, Day 7, Part 1
// https://adventofcode.com/2026/day/7

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');

const TARGET = 'SHOVEL';

const AT_PATTERN = /^(\w+) is at (-?\d+),(-?\d+)$/;
const FROM_PATTERN = /^(\w+) is ([+-]?\d+),([+-]?\d+) from (\w+)$/;
const BETWEEN_PATTERN = /^(\w+) is between (\w+) and (\w+)$/;

// Turns one line into the operation it describes.
function parseLine(line) {
  const at = line.match(AT_PATTERN);
  if (at) return { label: at[1], op: 'at', coords: [Number(at[2]), Number(at[3])] };

  const from = line.match(FROM_PATTERN);
  if (from) return { label: from[1], op: 'from', target: from[4], offset: [Number(from[2]), Number(from[3])] };

  const between = line.match(BETWEEN_PATTERN);
  if (between) return { label: between[1], op: 'between', first: between[2], second: between[3] };

  throw new Error(`Unknown kind of line: ${line}`);
}

// Each label's operations, parsed once so the input is never read again.
const operationsByLabel = new Map();
for (const operation of lines.map(parseLine)) {
  if (!operationsByLabel.has(operation.label)) operationsByLabel.set(operation.label, []);
  operationsByLabel.get(operation.label).push(operation);
}

const locationMap = new Map();
const inProcess = new Set();

// The coords one operation gives, or undefined if a label it needs can't be found.
function resolveOperation(operation) {
  if (operation.op === 'at') return operation.coords;

  if (operation.op === 'from') {
    const targetCoords = findLocation(operation.target);
    if (targetCoords === undefined) return undefined;
    return [targetCoords[0] + operation.offset[0], targetCoords[1] + operation.offset[1]];
  }

  const firstCoords = findLocation(operation.first);
  const secondCoords = findLocation(operation.second);
  if (firstCoords === undefined || secondCoords === undefined) return undefined;
  return [(firstCoords[0] + secondCoords[0]) / 2, (firstCoords[1] + secondCoords[1]) / 2];
}

// Follows the instructions only as far as needed, remembering every location
// it works out. A label already being looked up further up the call stack
// counts as not found, so two labels defined by each other can't loop forever.
function findLocation(label) {
  if (locationMap.has(label)) return locationMap.get(label);
  if (inProcess.has(label)) return undefined;
  inProcess.add(label);

  try {
    for (const operation of operationsByLabel.get(label) ?? []) {
      const coords = resolveOperation(operation);
      if (coords !== undefined) {
        locationMap.set(label, coords);
        return coords;
      }
    }
    return undefined;
  } finally {
    inProcess.delete(label);
  }
}

function solve() {
  const coords = findLocation(TARGET);
  if (coords === undefined) throw new Error(`Could not find ${TARGET}`);
  return coords.join(',');
}

console.log('Part 1:', solve());
