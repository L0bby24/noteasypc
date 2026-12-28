import { error } from '@sveltejs/kit';
import { findProduct, products } from '../../../lib/products';

export const entries = () => products.map(({ slug }) => ({ slug }));

export function load({ params }: { params: { slug: string } }) {
	const product = findProduct(params.slug);
	if (!product) error(404, 'We don’t sell that');
	return { product };
}
