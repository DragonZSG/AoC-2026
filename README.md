# Advent of Code 2026

My solutions to [Advent of Code 2026](https://adventofcode.com/2026), written in JavaScript and run with Node.js.

There are no dependencies and no build step. Every solution is a plain file you run with `node`.

## Requirements

- [Node.js](https://nodejs.org/) 20.11 or newer

Nothing needs installing after you clone the repo.

## Layout

Each day has its own folder holding the puzzle input and one file per part.

```
day01/
  input.md            puzzle input (not committed, see below)
  part1.js            Part 1 solution
  part2.js            Part 2 solution
day02/
  ...
lib/input.js          reads a day's input
scripts/new-day.js    creates a day folder
template/             starter files copied into each new day
```

## Working on a day

### 1. Create the folder

```
npm run new
```

This creates the folder for the day after the highest one that exists, so the first run creates `day01/`. To create a specific day, pass its number:

```
npm run new 7
```

The command never overwrites a day that already exists.

### 2. Add your input

Paste your puzzle input into the day's `input.md` and save it. The command above prints the link to that day's input page.

### 3. Run a part

```
node day01/part1.js
node day01/part2.js
```

Each part prints its answer. A solution finds the `input.md` beside it, so it also runs from inside the day folder (`node part1.js`) or from an editor's run button.

## How input is read

Each solution starts like this:

```js
import { readInput } from '../lib/input.js';

const input = readInput(import.meta.dirname);
const lines = input.split('\n');
```

`readInput` returns the contents of `input.md` as one string:

- The file is read as plain text. Nothing in it is interpreted as markdown.
- Windows line endings are converted to `\n`.
- Trailing blank lines are removed. Leading whitespace is kept, because some puzzles depend on it.
- If the file is missing or empty, the solution stops with a message saying which file to fill in.

## Changing the starter files

New days are copied from `template/`. Edit `template/part1.js` and `template/part2.js` to change what every new day starts with. The text `__DAY__` in a template file is replaced with the day number.

## Puzzle inputs are not in this repo

Advent of Code [asks](https://adventofcode.com/about) that repositories leave out the puzzle text and puzzle inputs, so `.gitignore` excludes every `input.md`. To run these solutions yourself, create the day's `input.md` with your own input from [adventofcode.com](https://adventofcode.com/2026).
