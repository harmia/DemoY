const express = require('express');
const path = require('path');
const { generateMockPrices, fetchNordpoolSpotPrices } = require('./src/prices');
const { calculateCheapestWindow } = require('./src/scheduler');
const { readSettings, saveSettings } = require('./src/store');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/prices', async (_req, res) => {
  try {
    const prices = await fetchNordpoolSpotPrices();
    res.json(prices);
  } catch {
    res.json(generateMockPrices());
  }
});

app.get('/api/settings', (_req, res) => {
  res.json(readSettings());
});

app.post('/api/settings', (req, res) => {
  const departureTime = String(req.body.departureTime || '07:30');
  const chargingDurationHours = Number(req.body.chargingDurationHours || 4);

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(departureTime)) {
    return res.status(400).json({ error: 'Invalid departure time format (HH:MM)' });
  }

  if (!Number.isFinite(chargingDurationHours) || chargingDurationHours < 1 || chargingDurationHours > 24) {
    return res.status(400).json({ error: 'Charging duration must be between 1 and 24 hours' });
  }

  const saved = saveSettings({
    departureTime,
    chargingDurationHours: Math.floor(chargingDurationHours)
  });

  return res.json(saved);
});

app.get('/api/plan', async (_req, res) => {
  const settings = readSettings();
  let prices;

  try {
    prices = await fetchNordpoolSpotPrices();
  } catch {
    prices = generateMockPrices();
  }

  // Keep the API simple for the UI: one response contains both input and result.
  const schedule = calculateCheapestWindow(prices, settings.departureTime, settings.chargingDurationHours);

  res.json({
    settings,
    prices,
    schedule
  });
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`EV scheduler running on http://localhost:${port}`);
  });
}

module.exports = app;
