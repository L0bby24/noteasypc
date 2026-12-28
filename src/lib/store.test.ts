import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { limitOf, parseCart, setQty, totals } from './cart';
import { findProduct, findProducts, products, releaseDate, TYPES } from './products';
import photos from './photos.json';
import { peso } from './store';

const names = (filters: Parameters<typeof findProducts>[0]) => findProducts(filters).map((p) => p.name);

describe('the products', () => {
	it('have their own addresses and sensible prices', () => {
		expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
		for (const p of products) {
			expect(p.slug).toMatch(/^[a-z0-9-]+$/);
			expect(Number.isInteger(p.price) && p.price > 0).toBe(true);
			if (p.was) expect(p.was).toBeGreaterThan(p.price);
			if (p.preorder) expect(p.preorder.deposit).toBeLessThan(p.price);
			if (p.type === 'game') expect(p.platform).toBeDefined();
		}
	});
	it('have a credited photo, or a cover if they are games', () => {
		for (const p of products) {
			if (p.type === 'game') expect(p.cover, p.name).toBeDefined();
			else expect(p.photo && p.photo in photos && existsSync(`static/photos/${p.photo}.webp`), p.name).toBe(true);
		}
		const files = readdirSync('static/photos').map((f) => f.replace('.webp', ''));
		expect(files.sort()).toEqual(Object.keys(photos).sort());
		for (const p of Object.values(photos)) expect(p.by && p.license && p.page).toBeTruthy();
	});
	it('cover every type', () => {
		for (const type of Object.keys(TYPES)) expect(findProducts({ type }).length).toBeGreaterThan(0);
	});
});

describe('finding products', () => {
	it('matches every word, in any order and any capitals', () => {
		expect(names({ q: 'RTX geforce' })).toEqual(['GeForce RTX 5090 GameRock', 'GeForce RTX 4070 Aero OC', 'GeForce RTX 2080 Gaming X Trio']);
		expect(names({ q: 'toaster' })).toEqual([]);
	});
	it('combines filters', () => {
		const found = findProducts({ type: 'game', platform: 'PS5', only: 'stock' });
		expect(found.length).toBeGreaterThan(0);
		expect(found.every((p) => p.type === 'game' && p.platform === 'PS5' && p.stock > 0 && !p.preorder)).toBe(true);
	});
	it('puts each product in exactly one price range', () => {
		const total = ['0-3000', '3000-10000', '10000-25000', '25000-'].reduce((t, price) => t + findProducts({ price }).length, 0);
		expect(total).toBe(products.length);
	});
	it('ignores a price range that does not exist', () => {
		expect(findProducts({ price: 'free' })).toHaveLength(products.length);
	});
	it('sorts by price without changing the list', () => {
		const first = products[0];
		const prices = findProducts({ sort: 'low' }).map((p) => p.price);
		expect(prices).toEqual(prices.toSorted((a, b) => a - b));
		expect(products[0]).toBe(first);
	});
});

describe('the cart', () => {
	it('never holds more than the stock, or more than five', () => {
		expect(setQty([], 'halo-infinite', 9)).toEqual([{ slug: 'halo-infinite', qty: 2 }]);
		expect(setQty([], 'ryzen-5-7600', 9)).toEqual([{ slug: 'ryzen-5-7600', qty: 5 }]);
		expect(limitOf(findProduct('ga-h87m-d3h')!)).toBe(0);
		expect(setQty([], 'ga-h87m-d3h', 1)).toEqual([]);
	});
	it('changes and removes lines', () => {
		const cart = setQty(setQty([], 'elden-ring', 1), 'ryzen-5-7600', 2);
		expect(setQty(cart, 'elden-ring', 3)[0].qty).toBe(3);
		expect(setQty(cart, 'elden-ring', 0)).toEqual([{ slug: 'ryzen-5-7600', qty: 2 }]);
	});
	it('charges only the deposit for a pre-order', () => {
		const cart = setQty(setQty([], 'hollow-tide', 2), 'elden-ring', 1);
		expect(totals(cart)).toEqual({ now: 2 * 50000 + 249500, later: 2 * 299500, count: 3 });
	});
	it('survives damaged saved data', () => {
		expect(parseCart('not json')).toEqual([]);
		expect(parseCart('{"a":1}')).toEqual([]);
		expect(parseCart('[null,{"slug":"gone","qty":1},{"slug":"elden-ring","qty":"2"}]')).toEqual([{ slug: 'elden-ring', qty: 2 }]);
	});
});

it('shows whole pesos and dates that are never in the past', () => {
	expect(peso(249500)).toBe('₱2,495');
	expect(releaseDate(2, new Date(2026, 11, 28))).toBe('February 2027');
});
