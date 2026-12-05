# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a small Node.js/Express app. `server.js` configures Express and mounts the API; `config.js` holds shop, tax, inventory, and coupon settings. API handlers live in `routes/`; business logic is in `lib/` (pricing, tax, coupons, orders, inventory, ledger, reports, invoices, dates, and storage). The browser UI and assets are under `public/`. `data/db.json` is the local JSON datastore. Tests use Node's built-in test runner under `test/`.

## Build, Test, and Development Commands

- `npm install` installs the dependencies in `package.json`.
- `npm start` runs the app at `http://localhost:3000`; set `PORT` to use another port (PowerShell: `$env:PORT='3113'; npm start`).
- `npm test` runs the in-memory test suite with `node --test`; it does not read or write `data/db.json`.

## Coding Style & Naming Conventions

Follow the existing CommonJS style (`require` and `module.exports`) and use two-space indentation. Keep functions and local variables in `camelCase`, route filenames lowercase and plural where they represent resources (for example, `routes/orders.js`), and keep endpoint handlers thin by placing reusable business rules in `lib/`. There is no configured formatter or linter; match the surrounding file’s style.

## Testing Guidelines

Add focused tests with `node:test` and `node:assert`; do not add dependencies or read/write `data/db.json` in tests. For pricing, GST, coupon, inventory, date-filter, Khata, or cancellation changes, include normal and boundary cases in the change description.

## Commit & Pull Request Guidelines

Recent commits use short, lowercase, descriptive subjects (for example, `support hsn gst slabs and coupon maxDiscount caps`). Follow that style and keep each commit focused. Pull requests should explain the behavior changed, list manual or automated checks, note any `data/db.json` format changes, and include screenshots for visible UI changes.

## Security & Data Handling

Do not commit real customer, payment, or business data in `data/db.json`; use synthetic records in examples. Keep secrets out of `config.js` and source control. Treat changes to totals, GST, coupons, and Khata balances as financial logic and explain their impact clearly.
