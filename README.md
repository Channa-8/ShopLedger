# ShopLedger

ShopLedger is a small Node.js and Express point-of-sale app for retail and wholesale billing. It includes inventory tracking, customer Khata accounts, HSN-based GST pricing, coupon discounts, order history, reports, and printable invoices.

## Requirements

- Node.js 22 or newer
- npm

## Run locally

```sh
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). To use another port, set `PORT` before starting the app. In PowerShell:

```powershell
$env:PORT = '3113'
npm start
```

## Tests

```sh
npm test
```

Tests use Node's built-in test runner and in-memory records. They do not read or write `data/db.json`.

## Project layout

- `server.js` starts the Express app and mounts the API routes.
- `routes/` contains product, order, customer, and report endpoints.
- `lib/` contains pricing, GST, inventory, order, Khata, report, and invoice logic.
- `public/` contains the browser interface and its assets.
- `data/db.json` is the local JSON data store.
- `docs/architecture.svg` shows the main modules and order flow.

## Local data

The app reads and writes `data/db.json`. Use synthetic data for development and testing. This workshop app has no user authentication, so keep it local and do not expose it to untrusted networks.
