import { parseCart, setQty, type Line } from './cart';
import { parseOrders, placeOrder, withStock, type Details, type Order } from './orders';
import { findProduct } from './products';

const CART = 'noteasypc-cart';
const ORDERS = 'noteasypc-orders';
const THEME = 'noteasypc-theme';

// Some private windows block saving. The store still works there until the page closes.
const saved = new Map<string, string>();
function read(key: string) {
	try {
		return localStorage.getItem(key);
	} catch {
		return saved.get(key) ?? null;
	}
}
function write(key: string, value: string) {
	try {
		localStorage.setItem(key, value);
	} catch {
		saved.set(key, value);
	}
}

class App {
	orders = $state.raw<Order[]>(parseOrders(read(ORDERS)));
	/** Every product, with the stock that is left after the orders. */
	products = $derived(withStock(this.orders));
	cart = $state.raw<Line[]>([]);
	dark = $state(document.documentElement.dataset.theme === 'night');

	constructor() {
		this.cart = parseCart(read(CART), this.products);
		// Keeps every open tab the same.
		window.addEventListener('storage', (e) => {
			if (e.key === CART || e.key === ORDERS || e.key === null) this.refresh();
		});
	}
	refresh() {
		this.orders = parseOrders(read(ORDERS));
		this.cart = parseCart(read(CART), this.products);
	}
	find(slug: string) {
		return findProduct(slug, this.products);
	}
	set(slug: string, qty: number) {
		this.cart = setQty(this.cart, slug, qty, this.products);
		write(CART, JSON.stringify(this.cart));
	}
	/** Checks the stock again first, in case another tab bought the last one. */
	order(details: Details) {
		const wanted = this.cart;
		this.refresh();
		const result = placeOrder(wanted, details, this.orders);
		if ('order' in result) {
			this.orders = [...this.orders, result.order];
			write(ORDERS, JSON.stringify(this.orders));
			this.cart = [];
			write(CART, '[]');
		}
		return result;
	}
	/** Forgets the orders, which also puts their stock back. */
	clearOrders() {
		this.orders = [];
		write(ORDERS, '[]');
	}
	toggleDark() {
		this.dark = !this.dark;
		const theme = this.dark ? 'night' : 'day';
		document.documentElement.dataset.theme = theme;
		write(THEME, theme);
	}
}
export const app = new App();
