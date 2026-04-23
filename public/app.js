const form = document.getElementById('settings-form');
const summary = document.getElementById('plan-summary');
const timeline = document.getElementById('timeline');
const departureInput = document.getElementById('departureTime');
const durationInput = document.getElementById('chargingDurationHours');

function hourLabel(isoTime) {
  const d = new Date(isoTime);
  return `${String(d.getHours()).padStart(2, '0')}:00`;
}

function showError(message) {
  summary.textContent = message;
}

function renderTimeline(prices, schedule) {
  const maxPrice = Math.max(...prices.map((p) => p.price));
  const scheduledTimes = new Set((schedule?.slots || []).map((slot) => slot.time));

  timeline.innerHTML = prices
    .map((slot) => {
      // Bar height represents price. Green bars are the selected charging hours.
      const height = Math.max(8, (slot.price / maxPrice) * 100);
      const scheduled = scheduledTimes.has(slot.time) ? 'scheduled' : '';
      const title = `${hourLabel(slot.time)}: ${slot.price.toFixed(2)} c/kWh`;
      return `<div class="bar ${scheduled}" title="${title}" style="height:${height}%"><span>${new Date(slot.time).getHours()}</span></div>`;
    })
    .join('');
}

function renderSummary(schedule, settings) {
  if (!schedule) {
    summary.textContent = `No possible ${settings.chargingDurationHours} hour window before ${settings.departureTime}.`;
    return;
  }

  const start = new Date(schedule.start);
  const end = new Date(schedule.end);
  const range = `${start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  summary.textContent = `Best time to charge (${settings.chargingDurationHours}h): ${range}. Combined spot price: ${schedule.totalCost.toFixed(2)} c/kWh.`;
}

async function loadPlan() {
  try {
    const response = await fetch('/api/plan');
    if (!response.ok) {
      throw new Error('Unable to load charging plan right now.');
    }

    const data = await response.json();

    departureInput.value = data.settings.departureTime;
    durationInput.value = data.settings.chargingDurationHours;

    renderSummary(data.schedule, data.settings);
    renderTimeline(data.prices, data.schedule);
  } catch {
    showError('Could not load the charging plan. Please try again.');
    timeline.innerHTML = '';
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  try {
    const response = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        departureTime: departureInput.value,
        chargingDurationHours: Number(durationInput.value)
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Could not save settings.');
    }

    await loadPlan();
  } catch (error) {
    showError(error.message || 'Could not update settings. Please try again.');
  }
});

loadPlan();
