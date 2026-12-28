<script lang="ts">
	import CircleUser from '@lucide/svelte/icons/circle-user';
	import Moon from '@lucide/svelte/icons/moon';
	import Package from '@lucide/svelte/icons/package';
	import Search from '@lucide/svelte/icons/search';
	import ShoppingCart from '@lucide/svelte/icons/shopping-cart';
	import Sun from '@lucide/svelte/icons/sun';
	import '../app.css';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { app } from '../lib/app.svelte';
	import { totals } from '../lib/cart';
	import { DEPTS } from '../lib/products';
	import { STORE } from '../lib/store';

	let { children } = $props();
	let q = $state('');

	const shop = resolve('/shop');
	const links = [...Object.entries(DEPTS).map(([id, name]) => [`dept=${id}`, name]), ['only=preorders', 'Pre-orders'], ['only=deals', 'Deals']];
	const count = $derived(totals(app.cart).count);
	const account = $derived(!app.known ? 'Account' : !app.person ? 'Sign in' : app.person.guest ? 'Guest' : app.person.name.split(' ')[0]);
	const onShop = $derived(page.url.pathname.replace(/\/$/, '') === shop);
	// The search box shows what the Shop page is searching for.
	$effect(() => {
		q = onShop ? (page.url.searchParams.get('q') ?? '') : '';
	});

	function search(e: SubmitEvent) {
		e.preventDefault();
		void goto(q.trim() ? `${shop}?${new URLSearchParams({ q: q.trim() })}` : shop);
	}
</script>

<a href="#main" class="btn btn-primary absolute top-2 left-2 z-10 -translate-y-20 focus:translate-y-0">Skip to the products</a>

<header class="border-b border-base-300">
	<div class="wrap flex flex-wrap items-center gap-x-2 gap-y-3 py-3 sm:gap-x-6">
		<a href={resolve('/')} class="flex min-h-11 flex-col items-start justify-center text-xl leading-none font-extrabold tracking-tight sm:text-2xl sm:leading-none [font-stretch:116%]"><span class="origin-bottom-left -rotate-3 text-[0.6875rem] leading-none tracking-normal text-primary">Definitely</span> {STORE}</a>
		<form role="search" onsubmit={search} class="order-last flex w-full gap-2 md:order-none md:w-auto md:flex-1">
			<label class="input flex-1"><Search class="size-5 flex-none" /><span class="sr-only">Search the store</span><input id="search" type="search" placeholder="Search for a part, console or game" bind:value={q} /></label>
			<button class="btn btn-primary">Search</button>
		</form>
		<div class="ml-auto flex items-center sm:gap-1 md:ml-0">
			<button class="btn btn-ghost btn-square" onclick={() => app.toggleDark()} aria-label={app.dark ? 'Use light mode' : 'Use dark mode'} title={app.dark ? 'Use light mode' : 'Use dark mode'}>
				{#if app.dark}<Sun class="size-5" />{:else}<Moon class="size-5" />{/if}
			</button>
			<a href={resolve('/orders')} class="btn btn-ghost max-sm:btn-square sm:px-3"><Package class="size-5" /><span class="max-sm:sr-only">Orders</span></a>
			<a href={resolve('/cart')} class="btn btn-ghost px-2 sm:px-3"><ShoppingCart class="size-5" /><span class="max-sm:sr-only">Cart</span>{#if count}<span class="num rounded-full bg-primary px-2 text-sm text-primary-content">{count}<span class="sr-only"> items</span></span>{/if}</a>
			<a href={resolve('/account')} class="btn btn-ghost max-sm:btn-square sm:px-3" title={account}>
				{#if app.person && !app.person.guest}<span class="grid size-7 flex-none place-items-center rounded-full bg-primary text-sm text-primary-content" aria-hidden="true">{app.person.name.charAt(0).toUpperCase()}</span>{:else}<CircleUser class="size-6" />{/if}
				<span class="max-w-28 truncate max-lg:sr-only">{account}</span>
			</a>
		</div>
	</div>
	<nav aria-label="Departments" class="wrap flex gap-x-6 overflow-x-auto">
		{#each links as [query, name] (query)}
			{const [key, value] = $derived(query.split('='))}
			{const here = $derived(onShop && page.url.searchParams.get(key) === value)}
			<a href="{shop}?{query}" aria-current={here ? 'page' : undefined} class="flex min-h-11 flex-none items-center border-b-3 font-medium {here ? 'border-primary' : 'border-transparent hover:border-base-300'}">{name}</a>
		{/each}
	</nav>
</header>

<main id="main" class="wrap flex-1 py-6 lg:py-10">{@render children()}</main>

<footer class="mt-8 border-t border-base-300 py-6 text-sm">
	<div class="wrap">
		<p class="max-w-prose">{STORE} is a demo store. Prices, stock and pre-order games are made up, and nothing here can really be bought. The stock starts fresh every midnight. It is not connected to any brand or store. <a class="link" href={resolve('/credits')}>Photo credits</a></p>
	</div>
</footer>
