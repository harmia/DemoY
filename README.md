# DemoY

Smart EV charging scheduler web app that plans charging for the cheapest hours before departure.
The app fetches Nord Pool day-ahead spot prices (falls back to mock prices if the API is unavailable).

## Run

```bash
npm install
npm start
```

Open `http://localhost:3000`.

Optional environment variables:

- `NORDPOOL_API_URL` (default: `https://dataportal-api.nordpoolgroup.com/api/DayAheadPrices`)
- `NORDPOOL_AREA` (default: `FI`)
- `NORDPOOL_CURRENCY` (default: `EUR`)

## Test

```bash
npm test
```
