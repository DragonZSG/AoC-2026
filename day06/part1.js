// Advent of Code 2026, Day 6, Part 1
// https://adventofcode.com/2026/day/6

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');
const ballOfLights = {};

function addToList(id, values) {
  if (id in ballOfLights) {
    ballOfLights[id] = ballOfLights[id].union(new Set(values));
  } else {
    ballOfLights[id] = new Set(values);
  }
}

lines.forEach(el => {
  const split = el.split('-');
  const id = split[0];
  const values = split[1].split(',');
  addToList(id, values);
  values.forEach(val => addToList(val, [id]));
})

const keys = Object.keys(ballOfLights);
const sideLength = Math.sqrt(keys.length);
const gridOfLights = Array.from({ length: sideLength }, () => new Array(sideLength));
const middle = Math.floor(sideLength / 2);

function findFirstIdWithNumConnections(num, values) {
  for (const id of values) {
    const idVals = ballOfLights[id];
    if (idVals.size === num) return id;
  }
  throw new Error('you did it wrong');
}

function solve() {
  // Find a corner
  const cornerId = findFirstIdWithNumConnections(2, keys);
  gridOfLights[0][0] = cornerId;
  for (let r = 0; r < sideLength; r ++) {
    for (let c = 0; c < sideLength; c++) {
      const currId = gridOfLights[r][c];
      if (c === middle && r === middle) return currId;
      const values = new Set(ballOfLights[currId]);
      if (c === 0 && r === 0) {
        const vals = values.values().toArray();
        gridOfLights[0][1] = vals[0];
        gridOfLights[1][0] = vals[1];
        continue;
      }
      if (r > 0) values.delete(gridOfLights[r - 1][c]);
      if (c > 0) values.delete(gridOfLights[r][c - 1]);
      if (values.size === 1) {
        const [onlyConnection] = values;
        if (c === sideLength - 1) {
          gridOfLights[r + 1][c] = onlyConnection;
        } else {
          gridOfLights[r][c + 1] = onlyConnection;
        }
      } else {
        const checkCoords = r === 0 ? [r + 1, c - 1] : [r - 1, c + 1];
        const checkId = gridOfLights[checkCoords[0]][checkCoords[1]];
        if (checkCoords[0] === middle && checkCoords[1] === middle) return checkId;
        const otherVals = new Set(ballOfLights[checkId]);
        if (checkCoords[0] !== 0) otherVals.delete(gridOfLights[checkCoords[0] - 1][checkCoords[1]]);
        if (checkCoords[1] !== 0) otherVals.delete(gridOfLights[checkCoords[0]][checkCoords[1] - 1]);
        if (otherVals.size === 1) {
          const [onlyConnection] = otherVals;
          values.delete(onlyConnection);
          const [otherOnlyConnection] = values;
          if (checkCoords[0] === sideLength - 1) {
            gridOfLights[r + 1][c] = onlyConnection;
            gridOfLights[r][c + 1] = otherOnlyConnection;
          } else {
            gridOfLights[r][c + 1] = onlyConnection;
            gridOfLights[r + 1][c] = otherOnlyConnection;
          }
        } else {
          const [commonConnection] = values.intersection(otherVals);
          values.delete(commonConnection);
          otherVals.delete(commonConnection);
          const [leftoverVal] = values;
          const [lefoverOtherVal] = otherVals;
          if (r === 0) {
            gridOfLights[r + 1][c] = commonConnection;
            gridOfLights[r][c + 1] = leftoverVal;
            gridOfLights[r + 2][c - 1] = lefoverOtherVal;
          } else {
            gridOfLights[r][c + 1] = commonConnection;
            gridOfLights[r + 1][c] = leftoverVal;
            gridOfLights[r - 1][c + 2] = lefoverOtherVal;
          }
        }
      }
    }
  }
}

console.log('Part 1:', solve());
