# NotEasyPc

NotEasyPc is a demo online store for PC parts, consoles and games.

**Try it: https://l0bby24.github.io/noteasypc/**

This is a portfolio project. Prices, stock and pre-order games are made up, nothing can really be bought, and it is not connected to any brand or store.

## What works now

- Search, sort and filter by type, brand, console and price. Filters stay in the page address, so a search can be shared.
- A page for each product with its specs and stock.
- A cart that never goes over the stock, and is still there after a refresh.
- Pre-orders that ask only for a deposit now and show the rest separately.
- Checkout with delivery or store pickup and pretend payment. Stock goes down with every order, and the last one can only be sold once.
- An orders page that keeps the prices as they were on the day.
- Light and dark modes, on phones up to large screens.

## What comes next

1. Accounts and orders with Firebase
2. Owner pages for orders, products and money
3. Real covers for the real games

## Built with

SvelteKit, Svelte 5, TypeScript, Tailwind CSS, DaisyUI and Vitest.

## Run it on your computer

You need Node.js 26 and Yarn.

```
yarn install
yarn dev
```

Then open http://localhost:5175. On Windows PowerShell, type `yarn.cmd` if `yarn` is blocked.

| Command | What it does |
| --- | --- |
| `yarn test` | Runs the tests |
| `yarn typecheck` | Checks the types |
| `yarn build` | Builds the site |

Every push to `main` runs the tests and publishes the site to GitHub Pages.

## Photos

The product photos come from Wikimedia Commons and keep their own licenses. Each photographer and license is on the [photo credits page](https://l0bby24.github.io/noteasypc/credits) and in `src/lib/photos.json`. The game covers are drawings made for this project.
