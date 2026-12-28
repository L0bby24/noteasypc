import { parseCart, setQty, type Line } from './cart';

const KEY = 'noteasypc-cart';
const read = () => {
	try {
		return localStorage.getItem(KEY);
	} catch {
		return null; // Some private windows block saving. The cart still works until the page closes.
	}
};

class App {
	cart = $state.raw<Line[]>(parseCart(read()));
	dark = $state(document.documentElement.dataset.theme === 'night');

	constructor() {
		// Keeps the cart the same in every open tab.
		window.addEventListener('storage', (e) => {
			if (e.key === KEY || e.key === null) this.cart = parseCart(read());
		});
	}
	set(slug: string, qty: number) {
		this.cart = setQty(this.cart, slug, qty);
		try {
			localStorage.setItem(KEY, JSON.stringify(this.cart));
		} catch {
			// See read().
		}
	}
	toggleDark() {
		this.dark = !this.dark;
		const theme = this.dark ? 'night' : 'day';
		document.documentElement.dataset.theme = theme;
		try {
			localStorage.setItem('noteasypc-theme', theme);
		} catch {
			// See read().
		}
	}
}
export const app = new App();
