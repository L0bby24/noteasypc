import { totals, type Line } from './cart';
import { findProduct, products, type Product } from './products';

export const WAYS = { delivery: 'Delivery', pickup: 'Store pickup' } as const;
export const PAYMENTS = { gcash: 'GCash', card: 'Card', cash: 'Cash' } as const;
export type Way = keyof typeof WAYS;
export type Payment = keyof typeof PAYMENTS;

export const DELIVERY_FEE = 150_00;
export const FREE_FROM = 5_000_00;

/** What the checkout asks for. The name, number and address are only checked, and never saved. */
export type Details = { name: string; mobile: string; way: Way; address: string; payment: Payment };
/** Names and prices are copied in, so an old order never changes when the store does. */
export type OrderLine = { slug: string; name: string; qty: number; price: number; dueNow: number };
export type Order = {
	id: string;
	placed: Date;
	way: Way;
	payment: Payment;
	lines: OrderLine[];
	delivery: number;
	dueNow: number;
	dueLater: number;
	paid: number; // 0 until a cash order is handed over
};

/** How many of each product were sold today, by slug. */
export type Sold = Record<string, number>;
/** Different products in one order. Firestore limits the work its rules can do, and it refused real orders with five. */
export const MOST_PRODUCTS = 4;

/** What is left of each product today. */
export function withSold(sold: Sold, list = products): Product[] {
	return list.map((p) => (sold[p.slug] ? { ...p, stock: Math.max(0, p.stock - sold[p.slug]) } : p));
}

/** The date in the Philippines, like 20261228. The stock starts fresh every day. */
export const dayOf = (now = new Date()) => new Date(now.getTime() + 8 * 3600_000).toISOString().slice(0, 10).replaceAll('-', '');

/** Delivery is free for big orders. It counts the full price of pre-orders, not only the deposit. */
export function costs(cart: Line[], way: Way) {
	const { now, later } = totals(cart);
	const delivery = way === 'delivery' && now + later < FREE_FROM ? DELIVERY_FEE : 0;
	return { items: now + later, delivery, dueNow: now + delivery, dueLater: later };
}

/** A deposit holds a copy, so it has to be paid right away. */
export const cashAllowed = (cart: Line[]) => cart.every((l) => !findProduct(l.slug)?.preorder);

export type Problems = Partial<Record<'name' | 'mobile' | 'address' | 'payment' | 'cart', string>>;

/** Says what has to be fixed before the order can be sent. */
export function check(cart: Line[], details: Details): Problems {
	const problems: Problems = {};
	if (!details.name.trim()) problems.name = 'Enter a name.';
	if (!/^(09|\+?639)\d{9}$/.test(details.mobile.replace(/[\s-]/g, ''))) problems.mobile = 'Enter a mobile number like 0917 123 4567.';
	if (details.way === 'delivery' && details.address.trim().length < 10) problems.address = 'Enter the full address, with the city.';
	if (details.payment === 'cash' && !cashAllowed(cart)) problems.payment = 'Pre-order deposits can’t be paid in cash. Choose GCash or card.';
	if (!cart.length) problems.cart = 'Your cart is empty.';
	else if (cart.length > MOST_PRODUCTS) problems.cart = `One order can have up to ${MOST_PRODUCTS} different products. Take ${cart.length - MOST_PRODUCTS} out of your cart.`;
	return problems;
}

/** The first thing in the cart that there is not enough of. */
export function shortage(cart: Line[], sold: Sold): string | undefined {
	const list = withSold(sold);
	for (const { slug, qty } of cart) {
		const p = findProduct(slug, list);
		if (!p || qty > p.stock) return `${p?.name ?? 'Something in your cart'} just sold: ${p?.stock || 'none'} left. We updated your cart.`;
	}
}

export function makeOrder(cart: Line[], { way, payment }: Pick<Details, 'way' | 'payment'>, id = newId(), placed = new Date()): Order {
	const { delivery, dueNow, dueLater } = costs(cart, way);
	const lines = cart.map(({ slug, qty }) => {
		const p = findProduct(slug)!;
		return { slug, name: p.name, qty, price: p.price, dueNow: p.preorder?.deposit ?? p.price };
	});
	return { id, placed, way, payment, lines, delivery, dueNow, dueLater, paid: payment === 'cash' ? 0 : dueNow };
}

/** Six letters and numbers, without the ones that look alike. */
export function newId() {
	const from = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
	return 'NE-' + Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => from[n % from.length]).join('');
}

/** Online, the lines are kept by slug, so the security rules can look them up. */
export function toDoc({ id, placed, lines, ...order }: Order) {
	return { ...order, lines: Object.fromEntries(lines.map(({ slug, ...line }) => [slug, line])) };
}
export function fromDoc(id: string, placed: Date, doc: ReturnType<typeof toDoc>): Order {
	const lines = Object.entries(doc.lines).map(([slug, line]) => ({ slug, ...line }));
	return { ...doc, id, placed, lines: lines.sort((a, b) => a.name.localeCompare(b.name)) };
}
