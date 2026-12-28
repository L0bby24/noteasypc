import { parseCart, setQty, type Line } from './cart';
import { check, dayOf, withSold, type Details, type Order, type Problems, type Sold } from './orders';
import { findProduct } from './products';
import type { Person } from './cloud';

const CART = 'noteasypc-cart';
const THEME = 'noteasypc-theme';

function read(key: string) {
	try {
		return localStorage.getItem(key);
	} catch {
		return null; // Some private windows block saving. The cart still works until the page closes.
	}
}
function write(key: string, value: string) {
	try {
		localStorage.setItem(key, value);
	} catch {
		// See read().
	}
}

const OFFLINE = 'We couldn’t reach the store. Check your connection and try again.';
/** Firebase is a big download, so the page is drawn first. */
const cloud = () => import('./cloud');

class App {
	sold = $state.raw<Sold>({});
	/** Every product, with the stock that is left today. */
	products = $derived(withSold(this.sold));
	cart = $state.raw<Line[]>(parseCart(read(CART)));
	person = $state.raw<Person>();
	/** False until Firebase says who is signed in, so the page never shows the wrong thing first. */
	known = $state(false);
	/** Undefined while they load. */
	orders = $state.raw<Order[]>();
	/** Why the orders can't be shown, if they can't. */
	trouble = $state('');
	dark = $state(document.documentElement.dataset.theme === 'night');
	#day = '';
	#stopSold = () => {};
	#stopOrders = () => {};

	constructor() {
		window.addEventListener('storage', (e) => {
			if (e.key === CART || e.key === null) this.cart = parseCart(read(CART), this.products);
		});
		// A page left open overnight gets the new day's stock.
		document.addEventListener('visibilitychange', () => void this.#watchDay());
		void this.#watchDay();
		cloud().then(
			({ watchPerson, watchOrders }) =>
				watchPerson((person) => {
					this.person = person;
					this.known = true;
					this.#stopOrders();
					this.trouble = '';
					this.orders = person ? undefined : [];
					this.#stopOrders = watchOrders((orders) => (this.orders = orders), () => (this.trouble = OFFLINE));
				}),
			() => {
				this.trouble = OFFLINE;
				this.known = true;
			}
		);
	}
	async #watchDay() {
		const day = dayOf();
		if (day === this.#day) return;
		this.#day = day;
		try {
			const { watchSold } = await cloud();
			this.#stopSold();
			// If this fails the store still works, and the stock is checked again when someone orders.
			this.#stopSold = watchSold(day, (sold) => this.#update(sold), () => (this.#day = ''));
		} catch {
			this.#day = '';
		}
	}
	#update(sold: Sold) {
		this.sold = sold;
		const cart = parseCart(JSON.stringify(this.cart), this.products);
		if (JSON.stringify(cart) !== JSON.stringify(this.cart)) this.#save(cart);
	}
	#save(cart: Line[]) {
		this.cart = cart;
		write(CART, JSON.stringify(cart));
	}
	find(slug: string) {
		return findProduct(slug, this.products);
	}
	set(slug: string, qty: number) {
		this.#save(setQty(this.cart, slug, qty, this.products));
	}
	async order(details: Details): Promise<{ order: Order } | { problems: Problems }> {
		const problems = check(this.cart, details);
		if (Object.keys(problems).length) return { problems };
		try {
			const { sendOrder } = await cloud();
			const order = await sendOrder(this.cart, details);
			this.#save([]);
			return { order };
		} catch (error) {
			const soldOut = error instanceof (await cloud()).SoldOut;
			return { problems: { cart: soldOut ? (error as Error).message : OFFLINE } };
		}
	}
	async signIn() {
		try {
			const person = await (await cloud()).signInWithGoogle();
			// Linking a guest does not announce itself, so the name is set here.
			if (person) this.person = person;
			return '';
		} catch {
			return 'Google sign-in didn’t work. Allow pop-ups for this site and try again.';
		}
	}
	async guest() {
		try {
			await (await cloud()).continueAsGuest();
			return '';
		} catch {
			return OFFLINE;
		}
	}
	async signOut() {
		await (await cloud()).leave();
	}
	toggleDark() {
		this.dark = !this.dark;
		const theme = this.dark ? 'night' : 'day';
		document.documentElement.dataset.theme = theme;
		write(THEME, theme);
	}
}
export const app = new App();
