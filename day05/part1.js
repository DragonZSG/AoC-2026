// Advent of Code 2026, Day 5, Part 1
// https://adventofcode.com/2026/day/5

const availableButtons = {
  '4': a => {
    if (a === 0) return 4;
    return a * 10 + 4;
  },
  '*9': a => a * 9,
  '6': a => {
    if (a === 0) return 6;
    return a * 10 + 6;
  },
  '/2': a => Math.floor(a / 2),
  '1->9': a => {
    const string = a.toString();
    return Number(string.replaceAll('1', '9'));
  },
  '*7': a => a * 7,
  '0->9': a => {
    const string = a.toString();
    return Number(string.replaceAll('0', '9'));
  },
  'oct': a => {
    const oct = a.toString(8);
    return Number(oct);
  },
  'bksp': a => Math.floor(a / 10)
};

function solve() {
  const results = new Set();
  const buttons = Object.values(availableButtons);

  function pressButtons(curr, remainingPresses) {
    results.add(curr);
    if (remainingPresses === 0) return;
    for (const button of buttons) {
      pressButtons(button(curr), remainingPresses - 1)
    }
  }

  pressButtons(0, 3);

  let sum = 0;
  results.forEach(a => sum += a);
  return sum;
}

console.log('Part 1:', solve());
