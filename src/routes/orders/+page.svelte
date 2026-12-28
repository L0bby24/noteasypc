<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { app } from '../../lib/app.svelte';
	import { PAYMENTS, WAYS, type Order } from '../../lib/orders';
	import { peso, STORE } from '../../lib/store';

	const orders = $derived(app.orders.toReversed());
	const placed = $derived(app.orders.find((o) => o.id === page.url.searchParams.get('placed')));
	let sure = $state(false);

	const when = (o: Order) => new Date(o.placed).toLocaleString('en-PH', { dateStyle: 'long', timeStyle: 'short' });
	const progress = (o: Order) =>
		o.paid ? `${o.dueLater ? 'Deposit paid' : 'Paid'} with ${PAYMENTS[o.payment]}, waiting to be packed`
		: o.way === 'pickup' ? 'Pay in cash at the store'
		: 'Pay in cash when it arrives';
</script>

<svelte:head><title>Your orders | {STORE}</title></svelte:head>

{#if placed}
	<div class="board mb-8 flex items-start gap-3 p-5" role="status"><Check class="mt-0.5 size-6 flex-none" /><div><p class="text-lg font-bold">Thank you, {placed.name}. Your order is in.</p><p class="num">The number is {placed.id}. It’s a demo, so nothing will really arrive.</p></div></div>
{/if}

<h1>Your orders</h1>
{#if !orders.length}
	<p class="mt-3 text-lg">No orders yet. They show up here after you check out.</p>
	<a href={resolve('/shop')} class="btn btn-primary mt-4">Browse the store</a>
{:else}
	<ul class="mt-6 grid max-w-4xl gap-5">
		{#each orders as o (o.id)}
			<li class="num rounded-box border border-base-300 p-5">
				<div class="flex flex-wrap items-baseline justify-between gap-x-6"><h2 class="text-xl!">{o.id}</h2><p class="text-sm">{when(o)}</p></div>
				<p class="mt-1 font-semibold">{progress(o)}</p>
				<ul class="mt-4 grid gap-2">{#each o.lines as l (l.slug)}<li class="flex justify-between gap-4"><span>{l.qty} × <a class="link" href={resolve('/product/[slug]', { slug: l.slug })}>{l.name}</a></span><span>{peso(l.price * l.qty)}</span></li>{/each}</ul>
				<dl class="mt-4 grid gap-2 border-t border-base-300 pt-4">
					<div class="flex justify-between gap-4"><dt>{WAYS[o.way]}{#if o.address}<span class="block text-sm">{o.address}</span>{/if}</dt><dd>{o.delivery ? peso(o.delivery) : 'Free'}</dd></div>
					<div class="flex justify-between gap-4 font-bold"><dt>{o.paid ? 'Paid' : 'To pay'}</dt><dd>{peso(o.dueNow)}</dd></div>
					{#if o.dueLater}<div class="flex justify-between gap-4"><dt>Due when pre-orders come out</dt><dd>{peso(o.dueLater)}</dd></div>{/if}
				</dl>
			</li>
		{/each}
	</ul>
	<div class="mt-8 flex flex-wrap items-center gap-3">
		{#if sure}
			<p>Remove all your orders and put the stock back?</p>
			<button class="btn btn-error" onclick={() => { app.clearOrders(); sure = false; }}>Remove them</button><button class="btn" onclick={() => (sure = false)}>Keep them</button>
		{:else}<button class="btn" onclick={() => (sure = true)}>Start the demo over</button>{/if}
	</div>
{/if}
