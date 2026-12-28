<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { STORE } from '../lib/store';

	const title = $derived(page.status === 404 ? (page.error?.message === 'Not Found' ? 'This page doesn’t exist' : page.error?.message) : 'Something went wrong');
</script>

<svelte:head><title>{title} | {STORE}</title></svelte:head>
<h1>{title}</h1>
<p class="mt-3 text-lg">{page.status === 404 ? 'It may have moved, or the address has a typo.' : 'Refresh the page to try again.'}</p>
<a href={resolve('/shop')} class="btn btn-primary mt-4">Browse the store</a>
