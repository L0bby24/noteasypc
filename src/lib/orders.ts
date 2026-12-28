import { totals, type Line } from './cart';
import { findProduct, products, type Product } from './products';

export const WAYS = { delivery: 'Delivery', pickup: 'Store pickup' } as const;
export const PAYMENTS = { gcash: 'GCash', card: 'Card', cash: 'Cash' } as const;
export type Way = keyof typeof WAYS;
export type Payment = keyof typeof PAYMENTS;

export const DELIVERY_FEE = 150_00;
export const FREE_FROM = 5_000_00;

export type Details = { name: string; mobile: string; way: Way; address: string; payment: Payment };
/** Names and prices are copied in, so an old order never changes when the store does. */
export type OrderLine = { slug: string; name: string; qty: number; price: number; dueNow: number };
export type Order = Details & {
	id: string;
	placed: string; // ISO date
	lines: OrderLine[];
	delivery: number;
	dueNow: number;
	dueLater: number;
	paid: number; // 0 until a cash order is handed over
};

/** What is left of a product is its first stock minus everything ordered. Nothing else keeps count. */
export function withStock(orders: Order[], list = products): Product[] {
	const sold = new Map<string, number>();
	for (const line of orders.flatMap((o) => o.lines)) sold.set(line.slug, (sold.get(line.slug) ?? 0) + line.qty);
	return list.map((p) => (sold.has(p.slug) ? { ...p, stock: Math.max(0, p.stock - sold.get(p.slug)!) } : p));
}

/** Delivery is free for big orders. It counts the full price of pre-orders, not only the deposit. */
export function costs(cart: Line[], way: Way) {
	const { now, later } = totals(cart);
	const delivery = way === 'delivery' && now + later < FREE_FROM ? DELIVERY_FEE : 0;
	return { items: now + later, delivery, dueNow: now + delivery, dueLater: later };
}

/** A deposit holds a copy, so it has to be paid right away. */
export const cashAllowed = (cart: Line[]) => cart.every((l) => !findProduct(l.slug)?.preorder);

export type Problems = Partial<Record<'name' | 'mobile' | 'address' | 'payment' | 'cart', string>>;

export function check(cart: Line[], details: Details, orders: Order[]): Problems {
	const problems: Problems = {};
	if (!details.name.trim()) problems.name = 'Enter a name.';
	if (!/^(09|\+?639)\d{9}$/.test(details.mobile.replace(/[\s-]/g, ''))) problems.mobile = 'Enter a mobile number like 0917 123 4567.';
	if (details.way === 'delivery' && details.address.trim().length < 10) problems.address = 'Enter the full address, with the city.';
	if (details.payment === 'cash' && !cashAllowed(cart)) problems.payment = 'Pre-order deposits can’t be paid in cash. Choose GCash or card.';
	const now = withStock(orders);
	const short = cart.map((l) => ({ ...l, left: findProduct(l.slug, now)?.stock ?? 0 })).find((l) => l.qty > l.left);
	if (!cart.length) problems.cart = 'Your cart is empty.';
	else if (short) problems.cart = `${findProduct(short.slug)?.name ?? 'Something in your cart'} just sold: ${short.left || 'none'} left. We updated your cart.`;
	return problems;
}

/** Turns the cart into an order, or says what is wrong. */
export function placeOrder(cart: Line[], details: Details, orders: Order[], now = new Date()): { order: Order } | { problems: Problems } {
	const problems = check(cart, details, orders);
	if (Object.keys(problems).length) return { problems };
	const { delivery, dueNow, dueLater } = costs(cart, details.way);
	const last = Math.max(1000, ...orders.map((o) => Number(o.id.slice(3))));
	return {
		order: {
			...details,
			name: details.name.trim(),
			mobile: details.mobile.trim(),
			address: details.way === 'delivery' ? details.address.trim() : '',
			id: `NE-${last + 1}`,
			placed: now.toISOString(),
			lines: cart.map(({ slug, qty }) => {
				const p = findProduct(slug)!;
				return { slug, name: p.name, qty, price: p.price, dueNow: p.preorder?.deposit ?? p.price };
			}),
			delivery, dueNow, dueLater,
			paid: details.payment === 'cash' ? 0 : dueNow
		}
	};
}

/** Reads saved orders, dropping anything damaged. */
export function parseOrders(text: string | null): Order[] {
	try {
		const saved: unknown = JSON.parse(text ?? '[]');
		if (!Array.isArray(saved)) return [];
		return saved.filter(
			(o) =>
				/^NE-\d+$/.test(o?.id) && !isNaN(Date.parse(o.placed)) && o.way in WAYS && o.payment in PAYMENTS &&
				[o.delivery, o.dueNow, o.dueLater, o.paid].every(Number.isInteger) &&
				Array.isArray(o.lines) && o.lines.every((l: OrderLine) => typeof l?.slug === 'string' && [l.qty, l.price, l.dueNow].every(Number.isInteger))
		);
	} catch {
		return [];
	}
}
