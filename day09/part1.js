// Advent of Code 2026, Day 9, Part 1
// https://adventofcode.com/2026/day/9

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const grid = input.split('\n').map((line) => line.split(''));

const PRINT_TIME = {
  "|" : 2,
  "-" : 3,
  "F" : 5,
  "7" : 7,
  "L" : 11,
  "J" : 13,
  "#" : 0,
  "." : 0,
}

function checkNeighbor (r, c, pointsHere) {
  if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length) return 0;
  if (grid[r][c] === '.') return null;
  return pointsHere.includes(grid[r][c]) ? 1 : 0;
}

function tryToResolveTrace (r, c) {
  if (grid[r][c] !== '.') return 0;
  const possibleConnections = [];
  possibleConnections.push(checkNeighbor(r - 1, c, ['F', '7', '|']));   // up
  possibleConnections.push(checkNeighbor(r + 1, c, ['L', 'J', '|']));   // down
  possibleConnections.push(checkNeighbor(r, c - 1, ['F', 'L', '-']));   // left
  possibleConnections.push(checkNeighbor(r, c + 1, ['7', 'J', '-']));   // right
  const numConnections = possibleConnections.filter(connection => connection === 1).length;
  const numUnknowns = possibleConnections.filter(connection => connection === null).length;
  if (numConnections > 2) throw new Error('Cannot have more than 2 connections');
  if (numConnections + numUnknowns < 2) throw new Error('Cannot have only 1 connection');
  if (numConnections < 2 && numConnections + numUnknowns > 2) return 0;
  const connections = possibleConnections.map(connection => connection ?? (numConnections === 2 ? 0 : 1));
  if (arraysEqual(connections, [0, 1, 0, 1])) {
    grid[r][c] = 'F';
  } else if (arraysEqual(connections, [0, 1, 1, 0])) {
    grid[r][c] = '7';
  } else if (arraysEqual(connections, [1, 0, 0, 1])) {
    grid [r][c] = 'L';
  } else if (arraysEqual(connections, [1, 0, 1, 0])) {
    grid[r][c] = 'J';
  } else if (arraysEqual(connections, [1, 1, 0, 0])) {
    grid[r][c] = '|';
  } else if (arraysEqual(connections, [0, 0, 1, 1])) {
    grid[r][c] = '-';
  }
  return 1;
}

function seeWhatYouCanDoAboutFixingThoseTraces () {
  let changes = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      changes += tryToResolveTrace(r, c);
    }
  }
  return changes;
}

function reallyTryAsHardAsYouCanToFixAllThoseTraces () {
  let changes = 1;
  while (changes > 0) {
    changes = seeWhatYouCanDoAboutFixingThoseTraces();
  }
}

function calculatePrintTimes () {
  let printTime = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      const base = PRINT_TIME[grid[r][c]];
      const positionFactor = 1 + r + (c * 1000);
      printTime += (base * positionFactor);
    }
  }
  return printTime;
}

function arraysEqual(a, b) { 
  return a.length === b.length && a.every((val, index) => val === b[index]);
}

function solve() {
  reallyTryAsHardAsYouCanToFixAllThoseTraces();
  return calculatePrintTimes();
}

console.log('Part 1:', solve());
