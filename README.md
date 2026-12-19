# Smooth Pay — React Payment Gateway

A responsive React payment gateway simulator built with React, Vite and Zustand. It demonstrates card validation, a mock payment lifecycle, retries, and transaction history. No real payment is processed.

## Features

- Live card preview and Visa, Mastercard, and American Express detection
- Card number formatting and Luhn validation
- Expiry, CVV, cardholder name, and amount validation
- INR and USD support
- Simulated payment outcomes: success, failure, and timeout
- AbortController-based six-second timeout
- Up to three attempts per transaction, reusing the same transaction ID
- Transaction history persisted in localStorage
- Responsive checkout layout

## Test the application

Use dummy card numbers only. These values are for testing the frontend simulator; they are not connected to a payment processor.

| Card network | Test card number | CVV |
| --- | --- | --- |
| Visa | 4242 4242 4242 4242 | 123 |
| Mastercard | 5555 5555 5555 4444 | 123 |
| American Express | 3782 822463 10005 | 1234 |

Use a future expiry date (for example, 12/30) and a positive amount. The mock gateway randomly returns success, failure, or a timeout, so repeat a new transaction if you need to observe a different outcome.

## Run locally

Requirements: Node.js 18+ and npm.

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Deployment

This project is configured for Netlify. Connect the GitHub repository to Netlify and use:

- Build command: `npm run build`
- Publish directory: `dist`
- Base directory: leave blank (repository root)

Netlify will automatically redeploy when changes are pushed to `main`.

## Project structure

- `src/utils/` — card formatting and validation
- `src/services/` — simulated payment gateway
- `src/store/` — Zustand payment lifecycle and history
- `src/App.jsx` — checkout UI, payment result, and transaction history

## Safety

This is a frontend-only demonstration. Never enter real card details. Do not use this project to process actual payments.
