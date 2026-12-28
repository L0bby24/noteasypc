<script lang="ts">
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import { resolve } from '$app/paths';
	import { app } from '../../lib/app.svelte';
	import { limitOf, totals } from '../../lib/cart';
	import { DELIVERY_FEE, FREE_FROM } from '../../lib/orders';
	import ProductArt from '../../lib/ProductArt.svelte';
	import { releaseDate } from '../../lib/products';
	import Quantity from '../../lib/Quantity.svelte';
	import { peso, STORE } from '../../lib/store';

	const lines = $derived(app.cart.map((l) => ({ p: app.find(l.slug)!, qty: l.qty })));
	const total = $derived(totals(app.cart));
</script>

<svelte:head><title>Cart | {STORE}</title></svelte:head>

<h1>Your cart</h1>
{#if !lines.length}
	<p class="mt-3 text-lg">Nothing here yet.</p>
	<a href={resolve('/shop')} class="btn btn-primary mt-4">Browse the store</a>
{:else}
	<div class="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
		<ul class="border-t border-base-300">
			{#each lines as { p, qty } (p.slug)}
				<li class="grid grid-cols-[5rem_minmax(0,1fr)] gap-4 border-b border-base-300 py-4 sm:grid-cols-[7rem_minmax(0,1fr)_auto]">
					<a href={resolve('/product/[slug]', { slug: p.slug })} class="stage block self-start" tabindex="-1" aria-hidden="true"><ProductArt product={p} /></a>
					<div>
						<p class="text-sm">{p.platform ?? p.brand}</p>
						<a href={resolve('/product/[slug]', { slug: p.slug })} class="font-semibold underline-offset-4 hover:underline">{p.name}</a>
						<p class="num text-sm">{peso(p.price)} each{#if p.preorder}. Out {releaseDate(p.preorder.months)}, {peso(p.preorder.deposit)} deposit{/if}</p>
						<div class="mt-3 flex items-center gap-2">
							<Quantity {qty} most={limitOf(p)} name={p.name} change={(n) => app.set(p.slug, n)} />
							<button class="btn btn-ghost btn-square" aria-label="Remove {p.name}" title="Remove" onclick={() => app.set(p.slug, 0)}><Trash2 class="size-5" /></button>
						</div>
					</div>
					<strong class="num col-start-2 text-lg sm:col-start-3 sm:text-right">{peso(p.price * qty)}</strong>
				</li>
			{/each}
		</ul>
		<section class="rounded-box bg-base-200 p-5" aria-label="Total">
			<dl class="num grid gap-2">
				{#if total.later}
					<div class="flex justify-between gap-4"><dt>All items</dt><dd>{peso(total.now + total.later)}</dd></div>
					<div class="flex justify-between gap-4"><dt>Due when pre-orders come out</dt><dd>{peso(total.later)}</dd></div>
				{/if}
				<div class="flex items-baseline justify-between gap-4"><dt class="font-semibold">{total.later ? 'Due now' : 'Total'}</dt><dd class="text-3xl font-extrabold">{peso(total.now)}</dd></div>
			</dl>
			<p class="mt-3 text-sm">{total.now + total.later < FREE_FROM ? `Delivery is ${peso(DELIVERY_FEE)}, or free from ${peso(FREE_FROM)}. Store pickup is always free.` : 'Delivery is free for this order.'}</p>
			<a href={resolve('/checkout')} class="btn btn-primary mt-4 w-full">Check out</a>
		</section>
	</div>
{/if}
