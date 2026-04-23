const test = require('node:test');
const assert = require('node:assert/strict');
const { fetchNordpoolSpotPrices } = require('../src/prices');

function mockJsonResponse(body, ok = true, status = 200) {
  return {
    ok,
    status,
    json: async () => body
  };
}

test('fetchNordpoolSpotPrices parses result rows and converts EUR/MWh to c/kWh', async () => {
  const originalFetch = global.fetch;
  global.fetch = async () =>
    mockJsonResponse({
      results: [
        { start_time: '2026-01-01T00:00:00Z', price: 100, price_unit: 'EUR/MWh' },
        { start_time: '2026-01-01T01:00:00Z', price: 95, price_unit: 'EUR/MWh' }
      ]
    });

  try {
    const prices = await fetchNordpoolSpotPrices({
      area: 'FI',
      startDate: new Date('2026-01-01T00:00:00Z')
    });

    assert.equal(prices.length, 2);
    assert.deepEqual(prices[0], { time: '2026-01-01T00:00:00.000Z', price: 10 });
    assert.deepEqual(prices[1], { time: '2026-01-01T01:00:00.000Z', price: 9.5 });
  } finally {
    global.fetch = originalFetch;
  }
});

test('fetchNordpoolSpotPrices parses multiAreaEntries payloads', async () => {
  const originalFetch = global.fetch;
  global.fetch = async () =>
    mockJsonResponse({
      multiAreaEntries: [
        {
          deliveryStart: '2026-01-01T00:00:00Z',
          entryPerArea: {
            FI: { value: 120 }
          }
        }
      ]
    });

  try {
    const prices = await fetchNordpoolSpotPrices({
      area: 'FI',
      startDate: new Date('2026-01-01T00:00:00Z')
    });

    assert.deepEqual(prices, [{ time: '2026-01-01T00:00:00.000Z', price: 12 }]);
  } finally {
    global.fetch = originalFetch;
  }
});

test('fetchNordpoolSpotPrices throws when Nordpool response is not successful', async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => mockJsonResponse({}, false, 503);

  try {
    await assert.rejects(
      fetchNordpoolSpotPrices({
        area: 'FI',
        startDate: new Date('2026-01-01T00:00:00Z')
      }),
      /Nordpool API request failed/
    );
  } finally {
    global.fetch = originalFetch;
  }
});
