<script lang="ts">
	import Minus from '@lucide/svelte/icons/minus';
	import Plus from '@lucide/svelte/icons/plus';

	type Props = { qty: number; most: number; name: string; change: (qty: number) => void };
	let { qty, most, name, change }: Props = $props();
</script>

<div class="flex items-center rounded-field border border-base-300" role="group" aria-label="How many {name}">
	<button type="button" class="btn btn-ghost btn-square" disabled={qty <= 1} aria-label="One less" onclick={() => change(qty - 1)}><Minus class="size-4" /></button>
	<span class="num w-8 text-center font-semibold" aria-live="polite">{qty}</span>
	<button type="button" class="btn btn-ghost btn-square" disabled={qty >= most} aria-label="One more" onclick={() => change(qty + 1)}><Plus class="size-4" /></button>
</div>
