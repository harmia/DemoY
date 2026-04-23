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

module.exports = {
  generateMockPrices
};
