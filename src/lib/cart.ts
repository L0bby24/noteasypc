import { findProduct, products, type Product } from './products';

export type Line = { slug: string; qty: number };
export const MOST = 5; // of one product in one order

export const limitOf = (p: Product) => Math.min(MOST, p.stock);

/** Sets how many of a product are in the cart, never more than there are. Zero takes it out. */
export function setQty(cart: Line[], slug: string, qty: number, list = products): Line[] {
	const product = findProduct(slug, list);
	const amount = product ? Math.max(0, Math.min(Math.trunc(qty) || 0, limitOf(product))) : 0;
	if (!amount) return cart.filter((l) => l.slug !== slug);
	if (cart.some((l) => l.slug === slug)) return cart.map((l) => (l.slug === slug ? { slug, qty: amount } : l));
	return [...cart, { slug, qty: amount }];
}

export const qtyOf = (cart: Line[], slug: string) => cart.find((l) => l.slug === slug)?.qty ?? 0;

/** For a pre-order only the deposit is due now. The rest is due when it comes out. */
export function totals(cart: Line[]) {
	let now = 0;
	let later = 0;
	for (const { slug, qty } of cart) {
		const p = findProduct(slug);
		if (!p) continue;
		const due = p.preorder?.deposit ?? p.price;
		now += due * qty;
		later += (p.price - due) * qty;
	}
	return { now, later, count: cart.reduce((t, l) => t + l.qty, 0) };
}

/** Reads a saved cart, dropping anything damaged, sold out or no longer sold. */
export function parseCart(text: string | null, list = products): Line[] {
	try {
		const saved: unknown = JSON.parse(text ?? '[]');
		if (!Array.isArray(saved)) return [];
		return saved.reduce<Line[]>((cart, l) => (typeof l?.slug === 'string' ? setQty(cart, l.slug, Number(l.qty), list) : cart), []);
	} catch {
		return [];
	}
}
