<script lang="ts">
	import SlidersHorizontal from '@lucide/svelte/icons/sliders-horizontal';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { app } from '../../lib/app.svelte';
	import ProductCard from '../../lib/ProductCard.svelte';
	import { DEPTS, findProducts, PLATFORMS, PRICES, products, SORTS, TYPES, type Filters } from '../../lib/products';
	import { STORE } from '../../lib/store';

	const filters = $derived(Object.fromEntries(page.url.searchParams) as Filters);
	const found = $derived(findProducts(filters, app.products));
	const dept = $derived(filters.dept && filters.dept in DEPTS ? (filters.dept as keyof typeof DEPTS) : undefined);
	const types = $derived(Object.entries(TYPES).filter(([, t]) => !dept || t.dept === dept));
	// Only brands and consoles that would still find something.
	const brands = $derived([...new Set(findProducts({ ...filters, brand: undefined }).map((p) => p.brand))].sort());
	const showConsoles = $derived(findProducts({ ...filters, platform: undefined }).some((p) => p.platform));
	const title = $derived(
		filters.q ? `Results for “${filters.q}”`
		: filters.type && filters.type in TYPES ? TYPES[filters.type as keyof typeof TYPES].name
		: dept ? DEPTS[dept]
		: filters.only === 'preorders' ? 'Pre-orders'
		: filters.only === 'deals' ? 'Deals'
		: 'All products'
	);
	const used = $derived((['type', 'brand', 'platform', 'price', 'only'] as const).filter((k) => filters[k]).length);

	function change(key: keyof Filters, value: string) {
		const params = new URLSearchParams([...page.url.searchParams]);
		if (value) params.set(key, value);
		else params.delete(key);
		void goto(`${resolve('/shop')}?${params}`, { reset: false, replace: true });
	}
</script>

<svelte:head><title>{title} | {STORE}</title></svelte:head>

{#snippet choice(key: keyof Filters, label: string, any: string, options: (readonly [string, string])[])}
	<label class="field">{label}
		<select class="select" value={filters[key] ?? ''} onchange={(e) => change(key, e.currentTarget.value)}>
			<option value="">{any}</option>
			{#each options as [value, name] (value)}<option {value}>{name}</option>{/each}
		</select>
	</label>
{/snippet}
{#snippet choices()}
	<div class="grid gap-4 sm:max-lg:grid-cols-2">
		{@render choice('type', 'Type', 'All types', types.map(([id, t]) => [id, t.name] as const))}
		{@render choice('brand', 'Brand', 'All brands', (filters.brand && !brands.includes(filters.brand) ? [filters.brand, ...brands] : brands).map((b) => [b, b] as const))}
		{#if showConsoles || filters.platform}{@render choice('platform', 'Console', 'All consoles', PLATFORMS.map((p) => [p, p] as const))}{/if}
		{@render choice('price', 'Price', 'Any price', Object.entries(PRICES))}
		{@render choice('only', 'Show', 'Everything', [['stock', 'In stock'], ['deals', 'Deals'], ['preorders', 'Pre-orders']])}
		{#if used}<a class="link flex min-h-11 items-center" href={filters.q || dept ? `?${new URLSearchParams({ ...(filters.q && { q: filters.q }), ...(dept && { dept }) })}` : resolve('/shop')}>Clear filters</a>{/if}
	</div>
{/snippet}

<div class="flex flex-wrap items-end justify-between gap-4">
	<div><h1>{title}</h1><p class="num mt-1" role="status">{found.length} of {products.length} products</p></div>
	<label class="flex items-center gap-2"><span class="flex-none">Sort by</span>
		<select id="sort" class="select" value={filters.sort && filters.sort in SORTS ? filters.sort : 'new'} onchange={(e) => change('sort', e.currentTarget.value === 'new' ? '' : e.currentTarget.value)}>
			{#each Object.entries(SORTS) as [value, name] (value)}<option {value}>{name}</option>{/each}
		</select>
	</label>
</div>

<div class="mt-6 grid gap-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
	<aside aria-label="Filters">
		<details class="rounded-box border border-base-300 lg:hidden"><summary class="flex min-h-11 cursor-pointer items-center gap-2 px-4 font-semibold"><SlidersHorizontal class="size-5" />Filters{#if used}<span class="num">({used})</span>{/if}</summary><div class="p-4 pt-2">{@render choices()}</div></details>
		<div class="hidden lg:block">{@render choices()}</div>
	</aside>
	{#if found.length}
		<ul class="grid grid-cols-2 content-start gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-4 min-[120rem]:grid-cols-5">{#each found as p (p.slug)}<li><ProductCard product={p} /></li>{/each}</ul>
	{:else}
		<div><p class="text-lg">Nothing matches that. Try fewer filters or a shorter search.</p><a href={resolve('/shop')} class="btn btn-primary mt-4">Show all products</a></div>
	{/if}
</div>
