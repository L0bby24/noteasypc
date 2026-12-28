<script lang="ts">
	import { resolve } from '$app/paths';
	import ProductArt from './ProductArt.svelte';
	import { releaseDate, TYPES, type Product } from './products';
	import { peso } from './store';

	let { product: p }: { product: Product } = $props();
</script>

<a href={resolve('/product/[slug]', { slug: p.slug })} class="group flex h-full flex-col">
	<div class="stage relative {p.stock ? '' : 'opacity-60'}">
		<div class="transition-transform duration-200 motion-safe:group-hover:-translate-y-1"><ProductArt product={p} /></div>
		{#if p.preorder}<span class="absolute top-2 left-2 rounded bg-secondary px-2 py-0.5 text-sm font-semibold text-secondary-content">Pre-order</span>
		{:else if p.was}<span class="num absolute top-2 left-2 rounded bg-secondary px-2 py-0.5 text-sm font-semibold text-secondary-content">Save {peso(p.was - p.price)}</span>{/if}
	</div>
	<p class="mt-3 text-sm">{p.platform ?? p.brand}<span class="sr-only">, {TYPES[p.type].name}</span></p>
	<h3 class="leading-snug font-semibold underline-offset-4 group-hover:underline">{p.name}</h3>
	<p class="num mt-auto flex flex-wrap items-baseline gap-x-2 pt-1"><strong class="text-xl">{peso(p.price)}</strong>{#if p.was}<s class="text-sm"><span class="sr-only">Before: </span>{peso(p.was)}</s>{/if}</p>
	<p class="num text-sm">
		{#if p.preorder}{peso(p.preorder.deposit)} deposit, out {releaseDate(p.preorder.months)}
		{:else if !p.stock}<span class="font-semibold text-error">Sold out</span>
		{:else if p.stock <= 5}<span class="font-semibold text-error">Only {p.stock} left</span>
		{:else}In stock{/if}
	</p>
</a>
