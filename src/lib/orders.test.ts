import { describe, expect, it } from 'vitest';
import { setQty } from './cart';
import { cashAllowed, check, costs, DELIVERY_FEE, parseOrders, placeOrder, withStock, type Details, type Order } from './orders';
import { findProduct, products } from './products';

const details: Details = { name: ' Ana Cruz ', mobile: '0917 123 4567', way: 'delivery', address: '12 Mabini Street, Quezon City', payment: 'gcash' };
const line = (slug: string, qty = 1) => [{ slug, qty }];
const place = (cart: ReturnType<typeof line>, orders: Order[] = [], change: Partial<Details> = {}) => {
	const result = placeOrder(cart, { ...details, ...change }, orders, new Date('2026-12-28T05:00:00Z'));
	if ('problems' in result) throw new Error(JSON.stringify(result.problems));
	return result.order;
};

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

describe('placing an order', () => {
	it('copies the prices, numbers the order and tidies the details', () => {
		const first = place(line('elden-ring', 2));
		expect(first).toMatchObject({ id: 'NE-1001', name: 'Ana Cruz', paid: 514000, dueNow: 514000, lines: [{ name: 'Elden Ring', qty: 2, price: 249500, dueNow: 249500 }] });
		expect(place(line('elden-ring'), [first]).id).toBe('NE-1002');
	});
	it('leaves cash orders unpaid, and drops the address for pickup', () => {
		expect(place(line('elden-ring'), [], { payment: 'cash' }).paid).toBe(0);
		expect(place(line('elden-ring'), [], { way: 'pickup' }).address).toBe('');
	});
	it('says what is wrong with the details', () => {
		const wrong = check(line('elden-ring'), { ...details, name: ' ', mobile: '12345', address: 'QC' }, []);
		expect(Object.keys(wrong).sort()).toEqual(['address', 'mobile', 'name']);
		expect(check(line('elden-ring'), { ...details, mobile: '+63 917 123 4567', way: 'pickup', address: '' }, [])).toEqual({});
		expect(check([], details, []).cart).toBeDefined();
	});
	it('does not take cash for a pre-order deposit', () => {
		expect(cashAllowed(line('hollow-tide'))).toBe(false);
		expect(check(line('hollow-tide'), { ...details, payment: 'cash' }, []).payment).toBeDefined();
	});
});

describe('stock', () => {
	it('goes down with each order and leaves the catalog alone', () => {
		const orders = [place(line('halo-infinite'))];
		expect(findProduct('halo-infinite', withStock(orders))?.stock).toBe(1);
		expect(findProduct('halo-infinite')?.stock).toBe(2);
		expect(withStock([])).toEqual(products);
	});
	it('sells the last one only once', () => {
		const slug = 'geforce-rtx-2080-gaming-x-trio';
		const orders = [place(line(slug))];
		expect(check(line(slug), details, orders).cart).toContain('none left');
		expect(setQty([], slug, 1, withStock(orders))).toEqual([]);
	});
});

it('reads saved orders and drops damaged ones', () => {
	const order = place(line('elden-ring'));
	expect(parseOrders(JSON.stringify([order, { id: 'NE-1' }, null, { ...order, dueNow: 'free' }]))).toEqual([order]);
	expect(parseOrders('nope')).toEqual([]);
	expect(parseOrders(null)).toEqual([]);
});
