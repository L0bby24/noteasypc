<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import { resolve } from '$app/paths';
	import { app } from '../lib/app.svelte';
	import ProductArt from '../lib/ProductArt.svelte';
	import ProductCard from '../lib/ProductCard.svelte';
	import { findProducts, products, TYPES, type Product, type Type } from '../lib/products';
	import { peso, STORE } from '../lib/store';

	const shop = resolve('/shop');
	const star = $derived(app.find('geforce-rtx-5090-gamerock')!);
	const types = (Object.keys(TYPES) as Type[]).map((type) => ({ type, name: TYPES[type].name, example: products.find((p) => p.type === type && !p.preorder)! }));
	const rows: [string, string, Product[]][] = $derived([
		['Deals', 'only=deals', findProducts({ only: 'deals' }, app.products).slice(0, 5)],
		['New arrivals', 'only=stock', findProducts({ only: 'stock' }, app.products).filter((p) => p.slug !== star.slug && !p.was).slice(0, 5)]
	]);
	const upcoming = $derived(findProducts({ only: 'preorders' }, app.products));
</script>

<svelte:head><title>{STORE}: PC parts, consoles and games</title></svelte:head>

<div class="grid gap-4 lg:grid-cols-[3fr_2fr]">
	<section class="board flex flex-col justify-center p-6 sm:p-10 lg:min-h-96">
		<h1 class="text-4xl! sm:text-5xl!">Building a PC isn’t easy. Buying the parts is.</h1>
		<p class="mt-4 max-w-md text-lg">Parts, consoles and games, with the specs that matter in plain words.</p>
		<div class="mt-6 flex flex-wrap gap-3">
			<a href="{shop}?dept=parts" class="btn border-0 bg-white text-[#10201a]">Shop PC parts</a>
			<a href="{shop}?dept=games" class="btn border-white bg-transparent text-white">See the games</a>
		</div>
	</section>
	<a href={resolve('/product/[slug]', { slug: star.slug })} class="stage group flex flex-col text-[#10201a]">
		<div class="mx-auto w-full max-w-72 flex-1"><ProductArt product={star} eager /></div>
		<div class="flex items-end justify-between gap-4 p-6 pt-0">
			<div><h2 class="group-hover:underline">{star.name}</h2><p>{star.about}</p></div>
			<strong class="num text-2xl">{peso(star.price)}</strong>
		</div>
	</a>
</div>

<section class="mt-10">
	<h2>Shop by type</h2>
	<ul class="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5 xl:grid-cols-10">
		{#each types as { type, name, example } (type)}
			<li><a href="{shop}?type={type}" class="group block text-center text-sm font-medium"><span class="stage block"><ProductArt product={example} /></span><span class="mt-2 block underline-offset-4 group-hover:underline">{name}</span></a></li>
		{/each}
	</ul>
</section>

{#each rows as [title, query, list] (title)}
	<section class="mt-12">
		<div class="flex items-center justify-between gap-4"><h2>{title}</h2><a href="{shop}?{query}" class="link flex min-h-11 items-center gap-1">See all<span class="sr-only"> {title}</span><ArrowRight class="size-4" /></a></div>
		<ul class="mt-3 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 [&>li:last-child]:max-sm:hidden">{#each list as p (p.slug)}<li><ProductCard product={p} /></li>{/each}</ul>
	</section>
{/each}

<section class="mt-12 rounded-box bg-base-200 p-5 sm:p-8">
	<h2>Coming soon</h2>
	<p class="mt-2 max-w-prose">Pay a deposit now to hold your copy, and the rest when the game comes out.</p>
	<ul class="mt-5 grid gap-4 md:grid-cols-3">
		{#each upcoming as p (p.slug)}<li class="rounded-box bg-base-100 p-4"><ProductCard product={p} /></li>{/each}
	</ul>
</section>
