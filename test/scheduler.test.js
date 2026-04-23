const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateCheapestWindow } = require('../src/scheduler');

function buildPrices(startIso, values) {
  const start = new Date(startIso);
  return values.map((price, idx) => {
    const time = new Date(start);
    time.setHours(start.getHours() + idx);
    return { time: time.toISOString(), price };
  });
}

test('finds the cheapest contiguous charging window before departure', () => {
  const now = new Date('2026-01-01T00:00:00.000Z');
  const prices = buildPrices('2026-01-01T00:00:00.000Z', [10, 5, 4, 20, 1, 2, 8, 9]);

  const plan = calculateCheapestWindow(prices, '07:00', 2, now);

  assert.ok(plan);
  assert.equal(plan.start, '2026-01-01T04:00:00.000Z');
  assert.equal(plan.end, '2026-01-01T06:00:00.000Z');
  assert.equal(plan.totalCost, 3);
});

test('returns null when there is no feasible window', () => {
  const now = new Date('2026-01-01T10:00:00.000Z');
  const prices = buildPrices('2026-01-01T10:00:00.000Z', [2, 3, 4]);

  const plan = calculateCheapestWindow(prices, '10:30', 2, now);

  assert.equal(plan, null);
});
