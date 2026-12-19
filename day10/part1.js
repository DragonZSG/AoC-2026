// Advent of Code 2026, Day 10, Part 1
// https://adventofcode.com/2026/day/10

import { readInput } from "../lib/input.js";

const input = readInput(import.meta.dirname);
const grids = input
  .split("\n\n")
  .map((block) => block.split("\n").map((line) => line.split("")));
const robots = new Set();

const CRYSTAL = "#";
const ROBOT = "@";
const SHELTER = "S";

function findRobots() {
  for (let g = 0; g < grids.length; g++) {
    for (let c = 1; c < grids[g][0].length; c++) {
      if (grids[g][1][c] === ROBOT) robots.add([g, c]);
    }
  }
}

function findShelter([g, c]) {
  const visited = new Set();
  const queue = [];
  queue.push({ r: 1, c: c, steps: 0 });
  let head = 0;
  visited.add(`${1},${c}`);
  while (head < queue.length) {
    const {r, c, steps} = queue[head++];
    const node = grids[g][r][c];
    if (node === SHELTER) {
      return {grid: g, steps: steps};
    }
    const neighbors = [
      [r + 1, c],
      [r - 1, c],
      [r, c + 1],
      [r, c - 1],
    ];
    for (const coords of neighbors) {
      if (
        coords[0] < 0 ||
        coords[0] >= grids[g].length ||
        coords[1] < 0 ||
        coords[1] >= grids[g][0].length
      )
        continue;
      if (grids[g][coords[0]][coords[1]] === CRYSTAL) continue;
      if (visited.has(`${coords[0]},${coords[1]}`)) continue;
      visited.add(`${coords[0]},${coords[1]}`);
      queue.push({r: coords[0], c: coords[1], steps: steps + 1});
    }
  }
}

function solve() {
  findRobots()
  const shelters = Array.from(robots.values()).map(robot => findShelter(robot));
  const totals = {};
  shelters.forEach(({grid, steps}) => {
    if (totals[grid]) {
      totals[grid] += steps;
    } else {
      totals[grid] = steps;
    }
  });
  let result = 1;
  for (const key in totals) {
    result *= totals[key];
  }
  return result;
}

console.log("Part 1:", solve());
