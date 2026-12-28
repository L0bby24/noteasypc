<script lang="ts">
	import photos from '../../lib/photos.json';
	import { products } from '../../lib/products';
	import { STORE } from '../../lib/store';

	const nameOf = (id: string) => products.find((p) => p.photo === id)?.name;
</script>

<svelte:head><title>Photo credits | {STORE}</title></svelte:head>

<h1>Photo credits</h1>
<p class="mt-3 max-w-prose">The product photos come from Wikimedia Commons, where people share pictures for others to use. Thank you to everyone below. We cropped and resized each photo, and our versions are shared under the same license as the original. The game covers are our own drawings, not the real box art.</p>
<ul class="mt-6 max-w-4xl border-t border-base-300">
	{#each Object.entries(photos) as [id, photo] (id)}
		<li class="grid gap-x-6 border-b border-base-300 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
			<span class="font-semibold">{nameOf(id)}</span>
			<span class="wrap-anywhere"><a class="link" href={photo.page}>{photo.title}</a> by {photo.by}, {#if photo.licenseUrl}<a class="link" href={photo.licenseUrl}>{photo.license === 'FAL' ? 'Free Art License' : photo.license}</a>{:else}{photo.license.toLowerCase()}{/if}</span>
		</li>
	{/each}
</ul>
