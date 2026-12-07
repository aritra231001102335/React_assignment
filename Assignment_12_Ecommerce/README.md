# Assignment 12 — Redux Toolkit E-Commerce

A responsive storefront built as a standalone React + Vite project. Redux Toolkit manages the normalized product catalog, filters, cart, demo session, and order history.

## Run locally

```powershell
npm install
npm run dev
```

Run checks and create a production build:

```powershell
npm test
npm run lint
npm run build
```

## Features

- Fake Store API product loading with loading, error, and empty states.
- Normalized products (`createEntityAdapter`), memoized category and search/sort/price selectors.
- Product detail dialog, category filters, search, price cap, and sorting.
- Cart quantity controls, `SAVE10` / `STUDENT15` discounts, 8% tax, and persisted cart.
- Simulated sign-in and protected checkout/order-history pages. Any non-empty name and password work; no payment details are collected.
- Demo order placement and order history, persisted with cart and storefront preferences in browser storage.
- Redux async thunks, request states, and a development action logger.

Product data comes from `https://fakestoreapi.com`; the catalog needs an internet connection. Authentication and checkout are coursework demonstrations, not production services.

## Deploy to Vercel

This folder is an independent Vercel project within the repository:

1. Import the Git repository into Vercel.
2. Set **Root Directory** to `Assignment_12_Ecommerce`.
3. Use **Build Command** `npm run build` and **Output Directory** `dist`.
4. Deploy. The included `vercel.json` supports direct visits to the client-side routes.
