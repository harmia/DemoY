function nextDepartureDate(departureTime, fromDate = new Date()) {
  const [hours, minutes] = departureTime.split(':').map(Number);
  const departure = new Date(fromDate);
  departure.setSeconds(0, 0);
  departure.setHours(hours, minutes, 0, 0);

  // If today's departure time has already passed, schedule for tomorrow.
  if (departure <= fromDate) {
    departure.setDate(departure.getDate() + 1);
  }

  return departure;
}

function calculateCheapestWindow(prices, departureTime, durationHours, fromDate = new Date()) {
  const hours = Math.max(1, Math.floor(Number(durationHours) || 1));
  const departure = nextDepartureDate(departureTime, fromDate);

  let best = null;

  for (let i = 0; i <= prices.length - hours; i += 1) {
    const start = new Date(prices[i].time);
    const end = new Date(start);
    end.setHours(end.getHours() + hours);

    // Only consider windows that start now or later and finish before departure.
    if (start < fromDate || end > departure) {
      continue;
    }

    const selected = prices.slice(i, i + hours);
    const totalCost = selected.reduce((sum, p) => sum + p.price, 0);

    // Choose the contiguous block with the lowest total price.
    if (!best || totalCost < best.totalCost) {
      best = {
        start: start.toISOString(),
        end: end.toISOString(),
        totalCost: Number(totalCost.toFixed(2)),
        averagePrice: Number((totalCost / hours).toFixed(2)),
        slots: selected
      };
    }
  }

  return best;
}

module.exports = {
  nextDepartureDate,
  calculateCheapestWindow
};
