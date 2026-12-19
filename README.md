# PayFlow — React Payment Gateway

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

The repository is configured to deploy automatically to GitHub Pages whenever code is pushed to `main`.

After the GitHub Actions workflow completes, the app is available at:
https://niranjannayak2004.github.io/React-Payment-Gateway/

If Pages is not enabled yet, open **Settings → Pages** and select **GitHub Actions** as the build and deployment source.

## Project structure

- `src/utils/` — card formatting and validation
- `src/services/` — simulated payment gateway
- `src/store/` — Zustand payment lifecycle and history
- `src/App.jsx` — checkout UI, payment result, and transaction history

## Safety

This is a frontend-only demonstration. Never enter real card details. Do not use this project to process actual payments.
