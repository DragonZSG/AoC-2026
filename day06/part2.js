// Advent of Code 2026, Day 6, Part 2
// https://adventofcode.com/2026/day/6#part2

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');

// Where the instruction manual says lights 1, 2 and 3 go, and the light asked about.
const MANUAL_COORDS = { one: [47, 30], two: [29, 59], three: [56, 35] };
const TARGET_ID = '2026';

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
const coordsOfIds = new Map(); // id -> [r, c] in gridOfLights

function findFirstIdWithNumConnections(num, values) {
  for (const id of values) {
    if (ballOfLights[id].size === num) return id;
  }
  throw new Error(`No light has ${num} connections`);
}

function placeInGrid(r, c, id) {
  gridOfLights[r][c] = id;
  coordsOfIds.set(id, [r, c]);
}

// The connections of id that are not in the grid yet.
function unplacedConnections(id) {
  return ballOfLights[id].values().filter(val => !coordsOfIds.has(val)).toArray();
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
    const edgeId = values.find(id => ballOfLights[id].size < 4);
    placeInGrid(0, c, edgeId);
  }

  // Every other row: once the row above is complete, the light above has
  // exactly one connection left, the light directly below it.
  for (let r = 1; r < sideLength; r++) {
    for (let c = 0; c < sideLength; c++) {
      if (gridOfLights[r][c] !== undefined) continue;
      const values = unplacedConnections(gridOfLights[r - 1][c]);
      if (values.length !== 1) throw new Error(`Expected one light below [${r - 1},${c}], found ${values.length}`);
      const [onlyConnection] = values;
      placeInGrid(r, c, onlyConnection);
    }
  }
}

function findCoordsOfId(id) {
  return coordsOfIds.get(id);
}

function getAllTheCoords() {
  return {
    one: findCoordsOfId('1'),
    two: findCoordsOfId('2'),
    three: findCoordsOfId('3'),
    twentyTwentySix: findCoordsOfId(TARGET_ID),
  };
}

// Instead of turning the whole grid, turn the step between two lights.
// These are the 8 ways a step [r, c] can come out after rotating and/or
// mirroring the grid.
const ORIENTATIONS = [
  ([r, c]) => [r, c],   // as untangled
  ([r, c]) => [c, -r],  // rotated a quarter turn
  ([r, c]) => [-r, -c], // rotated a half turn
  ([r, c]) => [-c, r],  // rotated three quarters
  ([r, c]) => [r, -c],  // mirrored
  ([r, c]) => [-c, -r], // mirrored, then rotated a quarter turn
  ([r, c]) => [-r, c],  // mirrored, then rotated a half turn
  ([r, c]) => [c, r],   // mirrored, then rotated three quarters
];

const stepBetween = (from, to) => [to[0] - from[0], to[1] - from[1]];
const sameCoords = (a, b) => a[0] === b[0] && a[1] === b[1];

// An orientation is correct if it turns the steps from light 1 to lights 2
// and 3 into the same steps the manual's coordinates have.
function checkAllTheCoords(orient, { one, two, three }) {
  return (
    sameCoords(orient(stepBetween(one, two)), stepBetween(MANUAL_COORDS.one, MANUAL_COORDS.two)) &&
    sameCoords(orient(stepBetween(one, three)), stepBetween(MANUAL_COORDS.one, MANUAL_COORDS.three))
  );
}

// Light 1's real position, plus the turned step from light 1 to the target.
function translateCoords(orient, { one, twentyTwentySix }) {
  const [dr, dc] = orient(stepBetween(one, twentyTwentySix));
  return `${MANUAL_COORDS.one[0] + dr},${MANUAL_COORDS.one[1] + dc}`;
}

function solve() {
  untangleLights();
  const allTheCoords = getAllTheCoords();
  const orient = ORIENTATIONS.find(o => checkAllTheCoords(o, allTheCoords));
  if (!orient) throw new Error('No orientation puts lights 1, 2 and 3 where the manual says');
  return translateCoords(orient, allTheCoords);
}

console.log('Part 2:', solve());
