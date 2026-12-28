<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import ShoppingCart from '@lucide/svelte/icons/shopping-cart';
	import { resolve } from '$app/paths';
	import { app } from '../../../lib/app.svelte';
	import { limitOf, qtyOf } from '../../../lib/cart';
	import ProductArt from '../../../lib/ProductArt.svelte';
	import ProductCard from '../../../lib/ProductCard.svelte';
	import { DEPTS, findProducts, releaseDate, TYPES } from '../../../lib/products';
	import Quantity from '../../../lib/Quantity.svelte';
	import { peso, STORE } from '../../../lib/store';

	let { data } = $props();
	const p = $derived(app.find(data.product.slug)!);
	const type = $derived(TYPES[p.type]);
	const inCart = $derived(qtyOf(app.cart, p.slug));
	const room = $derived(limitOf(p) - inCart); // how many more fit in the cart
	// Starts at one again for each product.
	let qty = $derived.by(() => (void data.product, 1));
	const related = $derived(findProducts({ type: p.type }, app.products).filter((o) => o.slug !== p.slug && (!p.platform || o.platform === p.platform)).slice(0, 5));

	function add() {
		app.set(p.slug, inCart + qty);
		qty = 1;
	}
</script>

<svelte:head><title>{p.name} | {STORE}</title></svelte:head>

<nav aria-label="You are here" class="flex flex-wrap gap-x-2 text-sm">
	<a class="link" href="{resolve('/shop')}?dept={type.dept}">{DEPTS[type.dept]}</a>{#if type.name !== DEPTS[type.dept]}<span aria-hidden="true">/</span>
	<a class="link" href="{resolve('/shop')}?type={p.type}">{type.name}</a>{/if}
</nav>

<div class="mt-4 grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
	<div class="stage"><div class="mx-auto max-w-xl"><ProductArt product={p} alt={p.name} eager /></div></div>
	<div>
		<p>{p.brand}</p>
		<h1>{p.name}</h1>
		<p class="mt-3 max-w-prose text-lg">{p.about}</p>
		<p class="num mt-5 flex flex-wrap items-baseline gap-x-3"><strong class="text-4xl font-extrabold">{peso(p.price)}</strong>{#if p.was}<s>{peso(p.was)}</s><span class="rounded bg-secondary px-2 font-semibold text-secondary-content">Save {peso(p.was - p.price)}</span>{/if}</p>

		{#if p.preorder}
			<p class="num mt-3 max-w-prose">Out in <strong>{releaseDate(p.preorder.months)}</strong>. Pay {peso(p.preorder.deposit)} now to hold your copy, and {peso(p.price - p.preorder.deposit)} when it comes out.</p>
		{:else if !p.stock}<p class="mt-3 font-semibold text-error">Sold out</p>
		{:else if p.stock <= 5}<p class="num mt-3 font-semibold text-error">Only {p.stock} left</p>
		{:else}<p class="num mt-3">{p.stock} in stock</p>{/if}

		{#if p.stock}
			<div class="mt-5 flex flex-wrap gap-3">
				{#if room > 0}
					<Quantity {qty} most={room} name={p.name} change={(n) => (qty = n)} />
					<button class="btn btn-primary min-w-48" onclick={add}><ShoppingCart class="size-5" />{p.preorder ? 'Pre-order' : 'Add to cart'}</button>
				{:else}<p class="flex min-h-11 items-center">{p.stock > inCart ? `You can buy up to ${inCart} of these at once.` : 'You have all of them in your cart.'}</p>{/if}
			</div>
			<p class="mt-3 min-h-11" role="status">{#if inCart}<span class="num inline-flex min-h-11 items-center gap-2"><Check class="size-5" />{inCart} in your cart. <a class="link" href={resolve('/cart')}>See your cart</a></span>{/if}</p>
		{/if}

		<h2 class="mt-6">Specs</h2>
		<dl class="mt-2">{#each Object.entries(p.specs) as [name, value] (name)}<div class="grid grid-cols-[9rem_1fr] gap-4 border-b border-base-300 py-2.5"><dt>{name}</dt><dd class="font-semibold">{value}</dd></div>{/each}</dl>
	</div>
</div>

{#if related.length}
	<section class="mt-14">
		<h2>{p.platform ? `More ${p.platform} games` : `More ${type.name.toLowerCase()}`}</h2>
		<ul class="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">{#each related as r (r.slug)}<li><ProductCard product={r} /></li>{/each}</ul>
	</section>
{/if}
