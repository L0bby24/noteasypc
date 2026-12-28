# NotEasyPc

NotEasyPc is a demo online store for PC parts, consoles and games.

**Try it: https://l0bby24.github.io/noteasypc/**

This is a portfolio project. Prices, stock and pre-order games are made up, nothing can really be bought, and it is not connected to any brand or store.

## What works now

- Search, sort and filter by type, brand, console and price. Filters stay in the page address, so a search can be shared.
- A page for each product with its specs and stock.
- A cart that never goes over the stock, and is still there after a refresh.
- Pre-orders that ask only for a deposit now and show the rest separately.
- Checkout with delivery or store pickup and pretend payment. Everyone shares the same stock, and the last one can only be sold once. It starts fresh every midnight in the Philippines.
- Sign in as a guest or with Google. An order keeps the prices it was placed with, and only its owner can see it.
- Light and dark modes, on phones up to large screens.

## What comes next

1. Owner pages for orders, products and money
2. Real covers for the real games

## Built with

SvelteKit, Svelte 5, TypeScript, Tailwind CSS, DaisyUI, Firebase (Authentication and Cloud Firestore) and Vitest.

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
| `yarn rules` | Copies prices and stock into `firestore.rules` |

Every push to `main` runs the tests and publishes the site to GitHub Pages.

## How orders stay honest

The store has no server of its own, so anyone could change the code in their browser. `firestore.rules` protects the data instead:

- The prices and starting stock are in the rules, and every total is worked out again there.
- An order and the stock it takes are saved in one transaction. Each is refused without the other.
- People can only read their own orders, and nobody can change or delete one.
- Firestore limits the work its rules can do, so one order can have up to 4 different products.
- Names, mobile numbers and addresses are never saved.

After changing a product, run `yarn rules` and paste `firestore.rules` into the Firebase console, under Firestore Database > Rules. A test fails if the rules and the products don't match.

The Firebase settings in `src/lib/cloud.ts` are public on purpose. They only say which project to use.

## Photos

The product photos come from Wikimedia Commons and keep their own licenses. Each photographer and license is on the [photo credits page](https://l0bby24.github.io/noteasypc/credits) and in `src/lib/photos.json`. The game covers are drawings made for this project.
