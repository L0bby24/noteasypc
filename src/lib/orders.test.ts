import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { setQty } from './cart';
import { cashAllowed, check, costs, dayOf, DELIVERY_FEE, FREE_FROM, fromDoc, makeOrder, MOST_PRODUCTS, newId, shortage, toDoc, withSold, type Details } from './orders';
import { findProduct, products } from './products';

const details: Details = { name: 'Ana Cruz', mobile: '0917 123 4567', way: 'delivery', address: '12 Mabini Street, Quezon City', payment: 'gcash' };
const line = (slug: string, qty = 1) => [{ slug, qty }];

describe('what an order costs', () => {
	it('adds delivery to small orders only, and never to pickup', () => {
		expect(costs(line('elden-ring'), 'delivery')).toEqual({ items: 249500, delivery: DELIVERY_FEE, dueNow: 264500, dueLater: 0 });
		expect(costs(line('elden-ring'), 'pickup').delivery).toBe(0);
		expect(costs(line('playstation-5'), 'delivery').delivery).toBe(0);
	});
	it('takes only the deposit now, but counts the full price for free delivery', () => {
		expect(costs(line('hollow-tide', 2), 'delivery')).toEqual({ items: 699000, delivery: 0, dueNow: 100000, dueLater: 599000 });
	});
});

describe('making an order', () => {
	const placed = new Date('2026-12-28T05:00:00Z');
	it('copies the prices and keeps nothing personal', () => {
		const order = makeOrder(line('elden-ring', 2), details, 'NE-ABC234', placed);
		expect(order).toEqual({ id: 'NE-ABC234', placed, way: 'delivery', payment: 'gcash', delivery: 0 + DELIVERY_FEE, dueNow: 514000, dueLater: 0, paid: 514000, lines: [{ slug: 'elden-ring', name: 'Elden Ring', qty: 2, price: 249500, dueNow: 249500 }] });
		expect(makeOrder(line('elden-ring'), { ...details, payment: 'cash' }).paid).toBe(0);
	});
	it('comes back the same after being saved', () => {
		const order = makeOrder([...line('elden-ring', 2), ...line('hollow-tide')], details, 'NE-ABC234', placed);
		expect(fromDoc(order.id, placed, toDoc(order))).toEqual(order);
	});
	it('says what is wrong with the details', () => {
		const wrong = check(line('elden-ring'), { ...details, name: ' ', mobile: '12345', address: 'QC' });
		expect(Object.keys(wrong).sort()).toEqual(['address', 'mobile', 'name']);
		expect(check(line('elden-ring'), { ...details, mobile: '+63 917 123 4567', way: 'pickup', address: '' })).toEqual({});
		expect(check([], details).cart).toBeDefined();
		expect(check(products.slice(0, 5).map((p) => ({ slug: p.slug, qty: 1 })), details).cart).toContain('Take 1 out');
	});
	it('does not take cash for a pre-order deposit', () => {
		expect(cashAllowed(line('hollow-tide'))).toBe(false);
		expect(check(line('hollow-tide'), { ...details, payment: 'cash' }).payment).toBeDefined();
	});
});

describe('stock', () => {
	it('goes down with sales and leaves the catalog alone', () => {
		expect(findProduct('halo-infinite', withSold({ 'halo-infinite': 1 }))?.stock).toBe(1);
		expect(findProduct('halo-infinite')?.stock).toBe(2);
		expect(withSold({})).toEqual(products);
	});
	it('sells the last one only once', () => {
		const slug = 'geforce-rtx-2080-gaming-x-trio';
		expect(shortage(line(slug), {})).toBeUndefined();
		expect(shortage(line(slug), { [slug]: 1 })).toContain('none left');
		expect(setQty([], slug, 1, withSold({ [slug]: 1 }))).toEqual([]);
	});
	it('starts a new day at midnight in the Philippines', () => {
		expect(dayOf(new Date('2026-12-28T15:59:59Z'))).toBe('20261228');
		expect(dayOf(new Date('2026-12-28T16:00:00Z'))).toBe('20261229');
	});
});

describe('the security rules', () => {
	const rules = readFileSync('firestore.rules', 'utf8');
	it('have the same prices, deposits and stock as the store', () => {
		const found = [...rules.matchAll(/;([a-z0-9-]+) (\d+) (\d+) (\d+)/g)].map(([, slug, ...n]) => [slug, ...n.map(Number)]);
		expect(found, 'run "yarn rules"').toEqual(products.map((p) => [p.slug, p.price, p.preorder?.deposit ?? p.price, p.stock]));
	});
	it('use the same delivery fee, order size and order numbers', () => {
		expect(rules).toContain(`price < ${FREE_FROM} ? ${DELIVERY_FEE} : 0`);
		expect(MOST_PRODUCTS).toBeLessThanOrEqual(Number(rules.match(/slugs\.size\(\) <= (\d+)/)![1]));
		expect(newId()).toMatch(/^NE-[A-Z0-9]{6}$/);
	});
	it('list exactly the fields that are saved', () => {
		const saved = Object.keys({ ...toDoc(makeOrder(line('elden-ring'), details)), uid: '', day: '', placed: '' });
		const allowed = rules.match(/request\.resource\.data\.keys\(\)\.hasOnly\(\[([^\]]*)\]\)\n\s*&& request\.resource\.data\.uid/)![1].match(/\w+/g)!;
		expect(saved.sort()).toEqual(allowed.sort());
	});
});
