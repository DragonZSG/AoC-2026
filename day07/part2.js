// Advent of Code 2026, Day 7, Part 2
// https://adventofcode.com/2026/day/7#part2

import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');

const TARGET = 'X';
const ORIGIN = 'ORIGIN';

const AT_PATTERN = /^(\w+) is at (-?\d+),(-?\d+)$/;
const FROM_PATTERN = /^(\w+) is ([+-]?\d+),([+-]?\d+) from (\w+)$/;
const BETWEEN_PATTERN = /^(\w+) is between (\w+) and (\w+)$/;

// Turns one line into the operation it describes.
function parseLine(line) {
  const at = line.match(AT_PATTERN);
  if (at) return { label: at[1], op: 'at', offset: [Number(at[2]), Number(at[3])] };

  const from = line.match(FROM_PATTERN);
  if (from) return { label: from[1], op: 'from', target: from[4], offset: [Number(from[2]), Number(from[3])] };

  const between = line.match(BETWEEN_PATTERN);
  if (between) return { label: between[1], op: 'between', first: between[2], second: between[3] };

  throw new Error(`Unknown kind of line: ${line}`);
}

const operations = lines.map(parseLine);

// Every label's coords are stored as { anchor, offset }: the label is at
// anchor + offset. Labels tied together by "at" and "from" lines form groups
// that share an anchor. ORIGIN is the fixed point (0, 0), so a label anchored
// to ORIGIN has its real coords as its offset.
const locationMap = new Map();

function resolveCoords(label) {
  if (label === ORIGIN) return { anchor: ORIGIN, offset: [0, 0] };
  if (!locationMap.has(label)) locationMap.set(label, { anchor: label, offset: [0, 0] });

  const coords = locationMap.get(label);
  if (coords.anchor === label || coords.anchor === ORIGIN) return coords;

  // Point straight at the group's anchor, so later lookups skip the chain.
  const anchorCoords = resolveCoords(coords.anchor);
  const resolved = {
    anchor: anchorCoords.anchor,
    offset: [coords.offset[0] + anchorCoords.offset[0], coords.offset[1] + anchorCoords.offset[1]],
  };
  locationMap.set(label, resolved);
  return resolved;
}

// Records that one group's anchor is at toAnchor + offset, merging the groups.
function linkGroups(anchor, toAnchor, offset) {
  if (anchor === toAnchor) return;
  if (anchor === ORIGIN) {
    linkGroups(toAnchor, ORIGIN, [-offset[0], -offset[1]]);
    return;
  }
  locationMap.set(anchor, { anchor: toAnchor, offset });
}

// label = target + offset, rewritten in terms of the two groups' anchors.
function applyFrom(label, target, offset) {
  const labelCoords = resolveCoords(label);
  const targetCoords = resolveCoords(target);
  linkGroups(labelCoords.anchor, targetCoords.anchor, [
    targetCoords.offset[0] + offset[0] - labelCoords.offset[0],
    targetCoords.offset[1] + offset[1] - labelCoords.offset[1],
  ]);
}

// "at" is "from ORIGIN", so both kinds of line just merge groups. Every
// offset involved is a whole number.
function findKnownLocations() {
  for (const operation of operations) {
    if (operation.op === 'at') applyFrom(operation.label, ORIGIN, operation.offset);
    if (operation.op === 'from') applyFrom(operation.label, operation.target, operation.offset);
  }
}

const gcd = (a, b) => (b === 0n ? (a < 0n ? -a : a) : gcd(b, a % b));

// Subtracts a multiple of the pivot equation so its anchor drops out of
// equation. Both are scaled by whole numbers instead of divided, so every
// coefficient stays an exact whole number; a common factor is then removed.
function eliminate(equation, pivot) {
  const coefficient = equation.terms.get(pivot.anchor);
  if (coefficient === undefined) return;
  const pivotCoefficient = pivot.terms.get(pivot.anchor);

  const terms = new Map();
  for (const anchor of new Set([...equation.terms.keys(), ...pivot.terms.keys()])) {
    const value = pivotCoefficient * (equation.terms.get(anchor) ?? 0n) - coefficient * (pivot.terms.get(anchor) ?? 0n);
    if (value !== 0n) terms.set(anchor, value);
  }
  const values = equation.values.map((value, i) => pivotCoefficient * value - coefficient * pivot.values[i]);

  const divisor = [...terms.values(), ...values].reduce(gcd, 0n) || 1n;
  equation.terms = new Map([...terms].map(([anchor, value]) => [anchor, value / divisor]));
  equation.values = values.map(value => value / divisor);
}

// Each "between" line, 2·label = first + second, written over group anchors:
// 2·labelAnchor − firstAnchor − secondAnchor = firstOffset + secondOffset − 2·labelOffset.
// ORIGIN is 0, so it drops out. x and y share the same left-hand side.
function toEquation({ label, first, second }) {
  const s = resolveCoords(label);
  const a = resolveCoords(first);
  const b = resolveCoords(second);

  const terms = new Map();
  for (const [anchor, coefficient] of [[s.anchor, 2n], [a.anchor, -1n], [b.anchor, -1n]]) {
    if (anchor === ORIGIN) continue;
    const value = (terms.get(anchor) ?? 0n) + coefficient;
    if (value === 0n) terms.delete(anchor);
    else terms.set(anchor, value);
  }
  const values = [0, 1].map(i => BigInt(a.offset[i] + b.offset[i] - 2 * s.offset[i]));
  return { terms, values };
}

// Gauss–Jordan elimination over the group anchors: each equation removes one
// anchor from all the others, until every pinned-down anchor stands alone.
function solveRemainingEquations() {
  const pivots = [];
  for (const operation of operations) {
    if (operation.op !== 'between') continue;
    const equation = toEquation(operation);

    for (const pivot of pivots) eliminate(equation, pivot);
    const [anchor] = equation.terms.keys();
    if (anchor === undefined) continue;

    equation.anchor = anchor;
    for (const earlier of pivots) eliminate(earlier, equation);
    pivots.push(equation);
  }
  return pivots;
}

function solve() {
  findKnownLocations();
  const { anchor, offset } = resolveCoords(TARGET);
  if (anchor === ORIGIN) return offset.join(',');

  const pivot = solveRemainingEquations().find(p => p.anchor === anchor && p.terms.size === 1);
  if (pivot === undefined) throw new Error(`${TARGET} can't be pinned down by the instructions`);

  const coefficient = pivot.terms.get(anchor);
  return pivot.values.map((value, i) => {
    if (value % coefficient !== 0n) throw new Error(`${TARGET} is not at whole-number coords`);
    return Number(value / coefficient) + offset[i];
  }).join(',');
}

console.log('Part 2:', solve());
