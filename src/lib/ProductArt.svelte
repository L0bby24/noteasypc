<script lang="ts">
	import { asset } from '$app/paths';
	import GameCover from './GameCover.svelte';
	import type { Product } from './products';

	/** `eager` is for the picture at the top of a page. The others load as you scroll to them. */
	type Props = { product: Product; alt?: string; eager?: boolean };
	let { product, alt = '', eager = false }: Props = $props();
</script>

{#if product.photo}
	<!-- Multiply lets the white around a product take the colour of its stage. -->
	<img src={asset(`photos/${product.photo}.webp`)} {alt} width="800" height="800" loading={eager ? 'eager' : 'lazy'} class="block aspect-square w-full object-cover mix-blend-multiply" />
{:else}<GameCover {product} />{/if}
