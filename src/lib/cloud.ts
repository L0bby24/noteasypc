import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, linkWithPopup, onAuthStateChanged, signInAnonymously, signInWithCredential, signInWithPopup, signOut, type User } from 'firebase/auth';
import { collection, doc, getFirestore, onSnapshot, query, runTransaction, serverTimestamp, where } from 'firebase/firestore';
import type { Line } from './cart';
import { dayOf, fromDoc, makeOrder, shortage, toDoc, type Details, type Order, type Sold } from './orders';

// These are public: every visitor's browser needs them. firestore.rules is what protects the data.
const firebase = initializeApp({
	apiKey: 'AIzaSyD7HEa900GWuJ-4hWwsZeu1_ZiNyUwZBsk',
	authDomain: 'noteasypc.firebaseapp.com',
	projectId: 'noteasypc',
	appId: '1:915966816602:web:eacaa5d8a15df732190363'
});
const auth = getAuth(firebase);
const db = getFirestore(firebase);

export type Person = { guest: boolean; name: string };
const person = (user: User | null): Person | undefined => (user ? { guest: user.isAnonymous, name: user.displayName ?? 'Guest' } : undefined);

export const watchPerson = (change: (person: Person | undefined) => void) => onAuthStateChanged(auth, (user) => change(person(user)));

/** Today's sales, live. Everyone sees the same numbers. */
export const watchSold = (day: string, change: (sold: Sold) => void, fail: (error: Error) => void) =>
	onSnapshot(collection(db, 'days', day, 'stock'), (docs) => change(Object.fromEntries(docs.docs.map((d) => [d.id, d.data().sold as number]))), fail);

/** The signed-in person's own orders, newest first. */
export function watchOrders(change: (orders: Order[]) => void, fail: (error: Error) => void) {
	const uid = auth.currentUser?.uid;
	if (!uid) return () => {};
	return onSnapshot(
		query(collection(db, 'orders'), where('uid', '==', uid)),
		(docs) => {
			const orders = docs.docs.map((d) => {
				// The time is set by the server, so a brand new order does not have it for a moment.
				const { placed, uid: _uid, day: _day, ...order } = d.data({ serverTimestamps: 'estimate' });
				return fromDoc(d.id, placed.toDate(), order as ReturnType<typeof toDoc>);
			});
			change(orders.sort((a, b) => b.placed.getTime() - a.placed.getTime()));
		},
		fail
	);
}

/** Turns a guest into a Google account, which keeps their orders. */
export async function signInWithGoogle(): Promise<Person | undefined> {
	const google = new GoogleAuthProvider();
	try {
		const { user } = await (auth.currentUser?.isAnonymous ? linkWithPopup(auth.currentUser, google) : signInWithPopup(auth, google));
		return person(user);
	} catch (error) {
		const code = (error as { code?: string }).code;
		if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return person(auth.currentUser);
		// They already have an account here, so use that one.
		const known = code === 'auth/credential-already-in-use' && GoogleAuthProvider.credentialFromError(error as never);
		if (!known) throw error;
		return person((await signInWithCredential(auth, known)).user);
	}
}
export const continueAsGuest = () => signInAnonymously(auth);
export const leave = () => signOut(auth);

export class SoldOut extends Error {}

/** Saves the order and takes its stock in one step, so two people can't both get the last one. */
export async function sendOrder(cart: Line[], details: Details): Promise<Order> {
	const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
	const order = makeOrder(cart, details);
	// If someone else is faster, the rules refuse the old numbers. Then this looks again, and may find it sold out.
	for (let left = 3; ; left--) {
		try {
			await save(cart, order, user.uid);
			return order;
		} catch (error) {
			if ((error as { code?: string }).code !== 'permission-denied' || left <= 1) throw error;
		}
	}
}

function save(cart: Line[], order: Order, uid: string) {
	const day = dayOf();
	return runTransaction(db, async (tx) => {
		const stock = cart.map((l) => doc(db, 'days', day, 'stock', l.slug));
		const before = await Promise.all(stock.map((ref) => tx.get(ref)));
		const sold = Object.fromEntries(before.map((d, i) => [cart[i].slug, (d.data()?.sold as number) ?? 0]));
		const short = shortage(cart, sold);
		if (short) throw new SoldOut(short);
		tx.set(doc(db, 'orders', order.id), { ...toDoc(order), uid, day, placed: serverTimestamp() });
		cart.forEach((l, i) => tx.set(stock[i], { sold: sold[l.slug] + l.qty, order: order.id }));
	});
}
