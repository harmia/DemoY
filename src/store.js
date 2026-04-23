const fs = require('fs');
const path = require('path');

const storePath = path.join(__dirname, '..', 'data', 'store.json');
const defaultSettings = {
  departureTime: '07:30',
  chargingDurationHours: 4
};

function readSettings() {
  try {
    const file = fs.readFileSync(storePath, 'utf8');
    const parsed = JSON.parse(file);
    return {
      ...defaultSettings,
      ...parsed
    };
  } catch {
    return defaultSettings;
  }
}

function saveSettings(settings) {
  const sanitized = {
    departureTime: settings.departureTime,
    chargingDurationHours: Number(settings.chargingDurationHours)
  };

  try {
    fs.writeFileSync(storePath, JSON.stringify(sanitized, null, 2));
  } catch (error) {
    throw new Error(`Failed to save charging settings: ${error.message}`);
  }

  return sanitized;
}

module.exports = {
  readSettings,
  saveSettings,
  defaultSettings
};
