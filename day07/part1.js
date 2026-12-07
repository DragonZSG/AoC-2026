// Advent of Code 2026, Day 7, Part 1
// https://adventofcode.com/2026/day/7

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');
const locationMap = new Map();

const AT_PATTERN = /^\w+ is at (-?\d+),(-?\d+)$/;
const FROM_PATTERN = /^\w+ is ([+-]?\d+),([+-]?\d+) from (\w+)$/;
const BETWEEN_PATTERN = /^\w+ is between (\w+) and (\w+)$/;

function findLocation(label) {
  if (locationMap.has(label)) return locationMap.get(label);

  function resolveLine(ln) {
    const at = ln.match(AT_PATTERN);
    if (at) return [Number(at[1]), Number(at[2])];

    const from = ln.match(FROM_PATTERN);
    if (from) {
      const [x, y] = findLocation(from[3]);
      return [x + Number(from[1]), y + Number(from[2])];
    }

    const between = ln.match(BETWEEN_PATTERN);
    if (between) {
      const [x1, y1] = findLocation(between[1]);
      const [x2, y2] = findLocation(between[2]);
      return [(x1 + x2) / 2, (y1 + y2) / 2];
    }

    throw new Error(`Unknown kind of line: ${ln}`);
  }

  const labelLines = lines.filter(ln => new RegExp(`^${label} is `).test(ln));
  let coords;

  const atLine = labelLines.find(ln => AT_PATTERN.test(ln));
  if (atLine) {
    coords = resolveLine(atLine);
    locationMap.set(label, coords);
    if (label === 'SHOVEL') return coords;
  }

  for (const ln of labelLines) {
    if (ln === atLine) continue;
    const lineCoords = resolveLine(ln);
    if (coords === undefined) {
      coords = lineCoords;
      locationMap.set(label, coords);
      if (label === 'SHOVEL') return coords;
    }
  }

  return coords;
}

function solve() {
  return findLocation('SHOVEL').join(',');
}

console.log('Part 1:', solve());
