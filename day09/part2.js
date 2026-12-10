// Advent of Code 2026, Day 9, Part 2
// https://adventofcode.com/2026/day/9#part2

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');
const grid = lines.map((line) => line.split(''));
const width = grid[0].length;

const PRINT_TIME = { '|': 2, '-': 3, F: 5, '7': 7, L: 11, J: 13, '#': 0, '.': 0 };

const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]]; // up, down, left, right
const OPPOSITE = [1, 0, 3, 2];
// The two directions each trace connects in.
const EXITS = { '|': [0, 1], '-': [2, 3], F: [1, 3], '7': [1, 2], L: [0, 3], J: [0, 2] };

// Every chain of connected traces is a path with two open ends. An open end
// is a trace plus the direction it points in, packed into one number. For
// each open end, otherEnd holds the open end at the far side of its path, so
// "where does this path end?" is one lookup instead of a walk.
const otherEnd = new Map();
let unknownCount = grid.flat().filter(tile => tile === '.').length;
const endKey = (r, c, d) => (r * width + c) * 4 + d;
const step = (r, c, d) => [r + DIRS[d][0], c + DIRS[d][1]];

// The tile an open end points into.
function pointsInto(key) {
  const cell = Math.floor(key / 4);
  return step(Math.floor(cell / width), cell % width, key % 4);
}

// Adds a trace to the paths: each of its two exits either joins the path of a
// trace already pointing back at it, or becomes a new open end.
function addTrace(r, c) {
  const [d1, d2] = EXITS[grid[r][c]];
  const neighborKeys = [d1, d2].map(d => endKey(...step(r, c, d), OPPOSITE[d]));
  const [k1, k2] = neighborKeys;

  // Both exits lead to the two ends of the same path: this closes a loop.
  if (otherEnd.get(k1) === k2) {
    otherEnd.delete(k1);
    otherEnd.delete(k2);
    return [];
  }

  const outerEnds = [d1, d2].map((d, i) => {
    const key = neighborKeys[i];
    if (!otherEnd.has(key)) return endKey(r, c, d);
    const farEnd = otherEnd.get(key);
    otherEnd.delete(key);
    return farEnd;
  });
  otherEnd.set(outerEnds[0], outerEnds[1]);
  otherEnd.set(outerEnds[1], outerEnds[0]);
  return outerEnds;
}

// What the neighbor in direction d says about connecting this way:
// 1 = it demands a connection, null = it allows one, 0 = it disallows one.
function checkNeighbor(r, c, d) {
  const tile = grid[r + DIRS[d][0]]?.[c + DIRS[d][1]];
  if (tile === undefined || tile === '#') return 0;
  if (tile === '.') return null;
  return EXITS[tile].includes(OPPOSITE[d]) ? 1 : 0;
}

// The tile that the far end of a demanding neighbor's path points into.
function findPathEnd(r, c, d) {
  const [nr, nc] = step(r, c, d);
  return pointsInto(otherEnd.get(endKey(nr, nc, OPPOSITE[d])));
}

// Same deduction as Part 1, plus one rule: if a demanding neighbor's path
// ends at another of this tile's allowed neighbors, joining that neighbor
// would close a loop early, so it is disallowed. The exception is the very
// last closure: when this tile and that neighbor are the only unknowns left
// and everything else is one path, closing it completes the board. Returns
// the new path's outer ends if the tile was resolved, otherwise undefined.
function tryToResolveTrace(r, c) {
  const possibleConnections = [0, 1, 2, 3].map(d => checkNeighbor(r, c, d));
  const isFinalClosure = unknownCount === 2 && otherEnd.size === 2;
  possibleConnections.forEach((connection, d) => {
    if (connection !== 1 || isFinalClosure) return;
    const [er, ec] = findPathEnd(r, c, d);
    possibleConnections.forEach((other, d2) => {
      const [nr, nc] = step(r, c, d2);
      if (other === null && nr === er && nc === ec) possibleConnections[d2] = 0;
    });
  });

  const numConnections = possibleConnections.filter(connection => connection === 1).length;
  const numUnknowns = possibleConnections.filter(connection => connection === null).length;
  if (numConnections > 2) throw new Error(`Trace at ${r},${c} has more than 2 connections`);
  if (numConnections + numUnknowns < 2) throw new Error(`Trace at ${r},${c} can't get 2 connections`);
  if (numConnections < 2 && numConnections + numUnknowns > 2) return undefined;

  const connections = possibleConnections.map(connection => connection ?? (numConnections === 2 ? 0 : 1));
  grid[r][c] = Object.keys(EXITS).find(shape => EXITS[shape].every(d => connections[d] === 1));
  unknownCount--;
  return addTrace(r, c);
}

// A to-do list of tiles to check. Resolving a tile can affect its four
// neighbors, and also the tiles at the two far ends of the path it joined,
// since the early-loop rule depends on where paths end.
function reallyTryAsHardAsYouCanToFixAllThoseTraces() {
  const toCheck = [];
  const queued = new Set();
  const queue = (r, c) => {
    if (grid[r]?.[c] !== '.' || queued.has(r * width + c)) return;
    queued.add(r * width + c);
    toCheck.push([r, c]);
  };

  grid.forEach((row, r) => row.forEach((_, c) => queue(r, c)));
  while (toCheck.length > 0) {
    const [r, c] = toCheck.pop();
    queued.delete(r * width + c);
    const outerEnds = tryToResolveTrace(r, c);
    if (outerEnds === undefined) continue;
    for (const [dr, dc] of DIRS) queue(r + dr, c + dc);
    for (const key of outerEnds) queue(...pointsInto(key));
  }
}

function calculatePrintTimes() {
  let printTime = 0;
  grid.forEach((row, r) => row.forEach((tile, c) => {
    const positionFactor = 1 + r + (c * 1000);
    printTime += PRINT_TIME[tile] * positionFactor;
  }));
  return printTime;
}

function solve() {
  grid.forEach((row, r) => row.forEach((tile, c) => {
    if (tile in EXITS) addTrace(r, c);
  }));
  reallyTryAsHardAsYouCanToFixAllThoseTraces();
  if (grid.some(row => row.includes('.'))) throw new Error('Some damaged traces could not be deduced');
  return calculatePrintTimes();
}

console.log('Part 2:', solve());
