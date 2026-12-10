// Advent of Code 2026, Day 9, Part 1
// https://adventofcode.com/2026/day/9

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

// What the neighbor in direction d says about connecting this way:
// 1 = it demands a connection (a trace pointing here), null = it allows one
// (a damaged trace, still unknown), 0 = it disallows one (the edge, an
// obstruction, or a trace pointing elsewhere).
function checkNeighbor(r, c, d) {
  const tile = grid[r + DIRS[d][0]]?.[c + DIRS[d][1]];
  if (tile === undefined || tile === '#') return 0;
  if (tile === '.') return null;
  return EXITS[tile].includes(OPPOSITE[d]) ? 1 : 0;
}

// A damaged trace is always a trace, so it needs exactly two connections.
// It can be resolved once exactly two directions are possible, or once two
// are demanded. Returns whether the tile was resolved.
function tryToResolveTrace(r, c) {
  const possibleConnections = [0, 1, 2, 3].map(d => checkNeighbor(r, c, d));
  const numConnections = possibleConnections.filter(connection => connection === 1).length;
  const numUnknowns = possibleConnections.filter(connection => connection === null).length;
  if (numConnections > 2) throw new Error(`Trace at ${r},${c} has more than 2 connections`);
  if (numConnections + numUnknowns < 2) throw new Error(`Trace at ${r},${c} can't get 2 connections`);
  if (numConnections < 2 && numConnections + numUnknowns > 2) return false;

  const connections = possibleConnections.map(connection => connection ?? (numConnections === 2 ? 0 : 1));
  grid[r][c] = Object.keys(EXITS).find(shape => EXITS[shape].every(d => connections[d] === 1));
  return true;
}

// Instead of rescanning the whole board until nothing changes, keep a to-do
// list. Resolving a tile can only affect its four neighbors, so only those
// get checked again.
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
    if (!tryToResolveTrace(r, c)) continue;
    for (const [dr, dc] of DIRS) queue(r + dr, c + dc);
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
  reallyTryAsHardAsYouCanToFixAllThoseTraces();
  return calculatePrintTimes();
}

console.log('Part 1:', solve());
