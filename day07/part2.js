// Advent of Code 2026, Day 7, Part 2
// https://adventofcode.com/2026/day/7#part2

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');
const locationMap = new Map();
const foundLastRound = new Set();
const foundThisRound = new Set();

const ORIGIN = 'ORIGIN';

const AT_PATTERN = /^\w+ is at (-?\d+),(-?\d+)$/;
const FROM_PATTERN = /^\w+ is ([+-]?\d+),([+-]?\d+) from (\w+)$/;
const BETWEEN_PATTERN = /^\w+ is between (\w+) and (\w+)$/;

function getEntry(label) {
  if (!locationMap.has(label)) {
    locationMap.set(label, { references: [], referencedBy: [], coords: { anchor: label, offset: [0, 0] } });
  }
  return locationMap.get(label);
}

function resolveCoords(label) {
  const entry = locationMap.get(label);
  const { anchor, offset } = entry.coords;
  if (anchor === label || anchor === ORIGIN) return entry.coords;

  const anchorCoords = resolveCoords(anchor);
  entry.coords = {
    anchor: anchorCoords.anchor,
    offset: [offset[0] + anchorCoords.offset[0], offset[1] + anchorCoords.offset[1]],
  };
  return entry.coords;
}

function linkGroups(anchor, toAnchor, offset) {
  if (anchor === toAnchor) return undefined;
  if (anchor === ORIGIN) return linkGroups(toAnchor, ORIGIN, [-offset[0], -offset[1]]);
  locationMap.get(anchor).coords = { anchor: toAnchor, offset };
  return toAnchor;
}

function applyFrom(label, target, fromOffset) {
  const labelCoords = resolveCoords(label);
  const targetCoords = resolveCoords(target);
  return linkGroups(labelCoords.anchor, targetCoords.anchor, [
    targetCoords.offset[0] + fromOffset[0] - labelCoords.offset[0],
    targetCoords.offset[1] + fromOffset[1] - labelCoords.offset[1],
  ]);
}

function applyBetween(label, first, second) {
  const s = resolveCoords(label);
  const a = resolveCoords(first);
  const b = resolveCoords(second);

  if (a.anchor === b.anchor) {
    return linkGroups(s.anchor, a.anchor, [
      (a.offset[0] + b.offset[0]) / 2 - s.offset[0],
      (a.offset[1] + b.offset[1]) / 2 - s.offset[1],
    ]);
  }
  if (s.anchor === a.anchor) {
    return linkGroups(b.anchor, s.anchor, [
      2 * s.offset[0] - a.offset[0] - b.offset[0],
      2 * s.offset[1] - a.offset[1] - b.offset[1],
    ]);
  }
  if (s.anchor === b.anchor) {
    return linkGroups(a.anchor, s.anchor, [
      2 * s.offset[0] - a.offset[0] - b.offset[0],
      2 * s.offset[1] - a.offset[1] - b.offset[1],
    ]);
  }
  return undefined;
}

function addGroupToFoundThisRound(anchor) {
  for (const label of locationMap.keys()) {
    if (resolveCoords(label).anchor === anchor) foundThisRound.add(label);
  }
}

function findKnownLocations() {
  for (const line of lines) {
    // iterate through lines once
    // add all known information from every line to locationMap
    // know information is: lineIndex: (index of the lines array), label (first location on the line), references: (labels of other locations referenced in this line), referencedBy: (add the current line's label to the entry of the locations in references), coords: (leave undefined if unknown at this time.. aka, no 'at [x,y])
    const label = line.split(' is ')[0];
    const entry = getEntry(label);

    const at = line.match(AT_PATTERN);
    if (at) {
      entry.coords = { anchor: ORIGIN, offset: [Number(at[1]), Number(at[2])] };
    }
    // also all any keys with resolved coords to the foundThisRound set.
    foundThisRound.add(label);

    const from = line.match(FROM_PATTERN);
    if (from) {
      const offset = [Number(from[1]), Number(from[2])];
      entry.references.push({ label: from[3], op: 'from', offset });
      getEntry(from[3]).referencedBy.push({ label, op: 'from', offset });
    }

    const between = line.match(BETWEEN_PATTERN);
    if (between) {
      const [, first, second] = between;
      entry.references.push({ label: first, op: 'between', other: second });
      entry.references.push({ label: second, op: 'between', other: first });
      getEntry(first).referencedBy.push({ label, op: 'between', other: second });
      getEntry(second).referencedBy.push({ label, op: 'between', other: first });
    }
  }
}

function findNextLocations() {
  // Iterate through the foundThisRound set
  // find all labels referenced by each label in the foundThisRound set and try to resolve their coords:
  //    first remove the current label from the foundThisRound set. then,
  //    if they have '+/- x, y from ${label}' you should be able to resolve them right away and add this label to the foundThisRound set.
  //    if they have 'between ${label} and ${otherUnknownLabel}' you will have to check if the other unknown label has resolved coords. if not, then skip it. if so, resolve and add to the foundThisRound set.
  //    if you reach the label "X" and can resolve the coords, return early
  while (foundThisRound.size > 0) {
    for (const label of foundThisRound) foundLastRound.add(label);
    foundThisRound.clear();

    for (const label of foundLastRound) {
      foundLastRound.delete(label);
      const { references, referencedBy } = locationMap.get(label);

      for (const { label: reference, op, offset, other } of references) {
        const anchor = op === 'from'
          ? applyFrom(label, reference, offset)
          : applyBetween(label, reference, other);
        if (anchor === undefined) continue;
        addGroupToFoundThisRound(anchor);
        if (resolveCoords('X').anchor === ORIGIN) return;
      }

      for (const { label: referencer, op, offset, other } of referencedBy) {
        const anchor = op === 'from'
          ? applyFrom(referencer, label, offset)
          : applyBetween(referencer, label, other);
        if (anchor === undefined) continue;
        addGroupToFoundThisRound(anchor);
        if (resolveCoords('X').anchor === ORIGIN) return;
      }
    }
  }
}

const EPSILON = 1e-9;

function eliminate(equation, pivot) {
  const coefficient = equation.terms.get(pivot.anchor);
  if (coefficient === undefined) return;
  for (const [anchor, value] of pivot.terms) {
    const updated = (equation.terms.get(anchor) ?? 0) - coefficient * value;
    if (Math.abs(updated) < EPSILON) equation.terms.delete(anchor);
    else equation.terms.set(anchor, updated);
  }
  equation.values = equation.values.map((value, i) => value - coefficient * pivot.values[i]);
}

function solveRemainingEquations() {
  const equations = [];
  const seen = new Set();
  for (const [label, { references }] of locationMap) {
    for (const { label: first, op, other: second } of references) {
      if (op !== 'between') continue;
      const key = [label, ...[first, second].sort()].join(' ');
      if (seen.has(key)) continue;
      seen.add(key);

      const s = resolveCoords(label);
      const a = resolveCoords(first);
      const b = resolveCoords(second);
      const terms = new Map();
      for (const [anchor, coefficient] of [[s.anchor, 2], [a.anchor, -1], [b.anchor, -1]]) {
        if (anchor === ORIGIN) continue;
        const updated = (terms.get(anchor) ?? 0) + coefficient;
        if (Math.abs(updated) < EPSILON) terms.delete(anchor);
        else terms.set(anchor, updated);
      }
      if (terms.size === 0) continue;
      equations.push({ terms, values: [0, 1].map(i => a.offset[i] + b.offset[i] - 2 * s.offset[i]) });
    }
  }

  const pivots = [];
  for (const equation of equations) {
    for (const pivot of pivots) eliminate(equation, pivot);
    const [anchor, coefficient] = equation.terms.entries().next().value ?? [];
    if (anchor === undefined) continue;

    for (const [key, value] of equation.terms) equation.terms.set(key, value / coefficient);
    equation.values = equation.values.map(value => value / coefficient);
    const pivot = { anchor, ...equation };
    for (const earlier of pivots) eliminate(earlier, pivot);
    pivots.push(pivot);
  }

  const xAnchor = resolveCoords('X').anchor;
  const xPivot = pivots.find(pivot => pivot.anchor === xAnchor);
  if (xPivot !== undefined && xPivot.terms.size === 1) {
    linkGroups(xAnchor, ORIGIN, xPivot.values.map(Math.round));
  }
}

function solve() {
  findKnownLocations();
  findNextLocations();
  if (resolveCoords('X').anchor !== ORIGIN) solveRemainingEquations();
  const { anchor, offset } = resolveCoords('X');
  if (anchor !== ORIGIN) throw new Error(`X could not be pinned: it is still anchored to ${anchor}, not ${ORIGIN}`);
  return offset.join(',');
}

console.log('Part 2:', solve());
