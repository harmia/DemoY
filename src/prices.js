function generateMockPrices(startDate = new Date()) {
  const start = new Date(startDate);
  start.setMinutes(0, 0, 0);

  const prices = [];

  for (let i = 0; i < 24; i += 1) {
    const time = new Date(start);
    time.setHours(start.getHours() + i);

    const hour = time.getHours();
    const peak = hour >= 17 && hour <= 21;
    const nightDiscount = hour >= 0 && hour <= 5;
    const base = 8 + (i % 6) * 0.7;
    const modifier = peak ? 5 : nightDiscount ? -2.5 : 0;

    prices.push({
      time: time.toISOString(),
      price: Number((base + modifier).toFixed(2))
    });
  }

  return prices;
}

function toCentsPerKWh(price, unit = 'EUR/MWh') {
  const normalizedUnit = String(unit || '').toUpperCase();

  if (normalizedUnit.includes('MWH')) {
    return price / 10;
  }

  if (normalizedUnit.includes('KWH')) {
    return price * 100;
  }

  return price;
}

function extractPrice(entry, area) {
  const candidates = [entry?.price, entry?.value, entry?.spotPrice, entry?.priceAmount];
  const direct = candidates.find((candidate) => Number.isFinite(candidate));

  if (Number.isFinite(direct)) {
    return Number(direct);
  }

  const perArea = entry?.entryPerArea?.[area];
  if (Number.isFinite(perArea)) {
    return Number(perArea);
  }
  if (Number.isFinite(perArea?.price)) {
    return Number(perArea.price);
  }
  if (Number.isFinite(perArea?.value)) {
    return Number(perArea.value);
  }

  return null;
}

function normalizeNordpoolEntries(payload, area) {
  const rows = Array.isArray(payload?.multiAreaEntries)
    ? payload.multiAreaEntries
    : Array.isArray(payload?.results)
      ? payload.results
      : Array.isArray(payload)
        ? payload
        : [];

  return rows
    .map((entry) => {
      const time = entry?.deliveryStart || entry?.start_time || entry?.time;
      const rawPrice = extractPrice(entry, area);
      if (!time || !Number.isFinite(rawPrice)) {
        return null;
      }

      const converted = toCentsPerKWh(rawPrice, entry?.price_unit || payload?.price_unit);
      return {
        time: new Date(time).toISOString(),
        price: Number(converted.toFixed(2))
      };
    })
    .filter(Boolean)
    .sort((a, b) => Date.parse(a.time) - Date.parse(b.time));
}

async function fetchNordpoolSpotPrices({
  area = process.env.NORDPOOL_AREA || 'FI',
  currency = process.env.NORDPOOL_CURRENCY || 'EUR',
  startDate = new Date()
} = {}) {
  const date = new Date(startDate).toISOString().slice(0, 10);
  const baseUrl = process.env.NORDPOOL_API_URL || 'https://dataportal-api.nordpoolgroup.com/api/DayAheadPrices';
  const url = new URL(baseUrl);
  url.searchParams.set('date', date);
  url.searchParams.set('market', 'DayAhead');
  url.searchParams.set('deliveryArea', area);
  url.searchParams.set('currency', currency);

  const response = await fetch(url.toString(), {
    headers: {
      Accept: 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error(`Nordpool API request failed (${response.status})`);
  }

  const payload = await response.json();
  const prices = normalizeNordpoolEntries(payload, area);

  if (prices.length === 0) {
    throw new Error('Nordpool API did not return any hourly spot prices');
  }

  return prices;
}

module.exports = {
  generateMockPrices,
  fetchNordpoolSpotPrices
};
