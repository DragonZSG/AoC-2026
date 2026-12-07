// Advent of Code 2026, Day 6, Part 1
// https://adventofcode.com/2026/day/6

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');

// Every light's connections, in both directions.
const ballOfLights = {};
function addToList(id, values) {
  ballOfLights[id] ??= new Set();
  for (const val of values) ballOfLights[id].add(val);
}

lines.forEach(el => {
  const [id, list] = el.split('-');
  const values = list.split(',');
  addToList(id, values);
  values.forEach(val => addToList(val, [id]));
});

const keys = Object.keys(ballOfLights);
const sideLength = Math.sqrt(keys.length);
const gridOfLights = Array.from({ length: sideLength }, () => new Array(sideLength));
const middle = Math.floor(sideLength / 2);
const placedIds = new Set();

function findFirstIdWithNumConnections(num, values) {
  for (const id of values) {
    if (ballOfLights[id].size === num) return id;
  }
  throw new Error(`No light has ${num} connections`);
}

function placeInGrid(r, c, id) {
  gridOfLights[r][c] = id;
  placedIds.add(id);
}

// The connections of id that are not in the grid yet.
function unplacedConnections(id) {
  return ballOfLights[id].difference(placedIds);
}

// Lays every light out in the grid, one row at a time. Each light is decided
// by a neighbor that is already placed, so nothing is ever guessed.
function untangleLights() {
  // A corner has two connections: put one to its right and one below it.
  const cornerId = findFirstIdWithNumConnections(2, keys);
  placeInGrid(0, 0, cornerId);
  const [rightId, belowId] = ballOfLights[cornerId];
  placeInGrid(0, 1, rightId);
  placeInGrid(1, 0, belowId);

  // Top row: the light to the left has two unplaced connections, the next
  // light along the edge and the light below it. Edge lights have fewer than
  // 4 connections and inside lights have exactly 4, which tells them apart.
  for (let c = 2; c < sideLength; c++) {
    const values = unplacedConnections(gridOfLights[0][c - 1]);
    const edgeId = [...values].find(id => ballOfLights[id].size < 4);
    placeInGrid(0, c, edgeId);
  }

  // Every other row: once the row above is complete, the light above has
  // exactly one connection left, the light directly below it.
  for (let r = 1; r < sideLength; r++) {
    for (let c = 0; c < sideLength; c++) {
      if (gridOfLights[r][c] !== undefined) continue;
      const values = unplacedConnections(gridOfLights[r - 1][c]);
      if (values.size !== 1) throw new Error(`Expected one light below [${r - 1},${c}], found ${values.size}`);
      const [onlyConnection] = values;
      placeInGrid(r, c, onlyConnection);
    }
  }
}

function solve() {
  untangleLights();
  return gridOfLights[middle][middle];
}

console.log('Part 1:', solve());
