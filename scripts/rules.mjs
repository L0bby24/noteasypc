// Copies the prices and starting stock from products.ts into firestore.rules.
// Run "yarn rules" after changing a product, then paste firestore.rules into the Firebase console.
import { readFileSync, writeFileSync } from 'node:fs';
import { products } from '../src/lib/products.ts';

const file = new URL('../firestore.rules', import.meta.url);
const list = products.map((p) => `;${p.slug} ${p.price} ${p.preorder?.deposit ?? p.price} ${p.stock}`).join('');
const before = readFileSync(file, 'utf8').replace(/\r/g, '');
const catalog = /(function catalog\(\) \{\n {6}return ')[^']*(';)/;
if (!catalog.test(before)) throw new Error('No catalog() in firestore.rules');
const after = before.replace(catalog, (_, start, end) => start + list + end);
if (process.argv.includes('--check')) {
	if (after !== before) throw new Error('firestore.rules is out of date. Run "yarn rules".');
} else {
	writeFileSync(file, after);
	console.log(`firestore.rules now has ${products.length} products.`);
}
