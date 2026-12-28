<script lang="ts">
	import { tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { app } from '../../lib/app.svelte';
	import { cashAllowed, costs, PAYMENTS, WAYS, type Details, type Payment, type Problems, type Way } from '../../lib/orders';
	import { peso, STORE } from '../../lib/store';

	let details: Details = $state({ name: '', mobile: '', way: 'delivery', address: '', payment: 'gcash' });
	let problems: Problems = $state({});
	let sending = $state(false);
	let done = $state(false);
	let form = $state<HTMLFormElement>();

	const lines = $derived(app.cart.map((l) => ({ p: app.find(l.slug)!, qty: l.qty })));
	const cost = $derived(costs(app.cart, details.way));
	const cash = $derived(cashAllowed(app.cart));

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		if (sending) return;
		sending = true;
		problems = {};
		const result = await app.order({ ...details });
		if ('order' in result) {
			done = true;
			await goto(`${resolve('/orders')}?placed=${result.order.id}`, { replace: true });
			return;
		}
		problems = result.problems;
		sending = false;
		await tick();
		// Takes people straight to the first thing to fix.
		form?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]')?.focus();
	}
	const sample = () => {
		details = { ...details, name: 'Ana Cruz', mobile: '0917 123 4567', address: '12 Mabini Street, Quezon City' };
		problems = {};
	};
	const WAY_NOTES: Record<Way, string> = { delivery: '2 to 4 days', pickup: 'Free, ready in a day' };
	const payNote = (id: Payment) => (id !== 'cash' ? 'Pretend payment' : cash ? (details.way === 'pickup' ? 'Pay at the store' : 'Pay when it arrives') : 'Not for pre-orders');
</script>

<svelte:head><title>Checkout | {STORE}</title></svelte:head>

{#snippet problem(id: 'name' | 'mobile' | 'address' | 'payment')}
	{#if problems[id]}<span id="{id}-problem" class="text-sm font-semibold text-error">{problems[id]}</span>{/if}
{/snippet}
{#snippet option(name: 'way' | 'payment', value: string, label: string, note: string, disabled = false)}
	<label class="flex min-h-16 items-center gap-3 rounded-box border border-base-300 px-4 py-2 has-checked:border-primary has-checked:bg-base-200 {disabled ? 'opacity-60' : 'cursor-pointer'}">
		{#if name === 'way'}<input type="radio" class="radio radio-primary" name="way" {value} bind:group={details.way} />
		{:else}<input type="radio" class="radio radio-primary" name="payment" {value} {disabled} bind:group={details.payment} />{/if}
		<span><span class="block font-semibold">{label}</span><span class="block text-sm">{note}</span></span>
	</label>
{/snippet}

<h1>Checkout</h1>
{#if done}
	<p class="mt-3 text-lg">Your order is in…</p>
{:else if !lines.length}
	<p class="mt-3 text-lg" role="status">{problems.cart ?? 'Your cart is empty.'}</p>
	<a href={resolve('/shop')} class="btn btn-primary mt-4">Browse the store</a>
{:else}
	<p class="mt-2 max-w-prose">This is a demo, so please don’t use your real details. The name, number and address never leave this page, and no money moves.</p>
	{#if app.known}<p class="mt-2 max-w-prose">{app.person && !app.person.guest ? `You’re ordering as ${app.person.name}.` : 'You’re ordering as a guest.'}{#if !app.person || app.person.guest}{' '}<a class="link" href="{resolve('/account')}?from=checkout">Sign in instead</a>.{/if}</p>{/if}
	<form bind:this={form} onsubmit={submit} novalidate class="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
		<div class="grid gap-8">
			<fieldset>
				<legend class="text-xl font-bold">How do you want to get it?</legend>
				<div class="mt-3 grid gap-3 sm:grid-cols-2">{#each Object.entries(WAYS) as [id, label] (id)}{@render option('way', id, label, WAY_NOTES[id as Way])}{/each}</div>
			</fieldset>
			<fieldset>
				<legend class="text-xl font-bold">Who is it for?</legend>
				<button type="button" class="btn mt-3" onclick={sample}>Fill in sample details</button>
				<div class="mt-4 grid gap-4 sm:grid-cols-2">
					<label class="field">Name<input id="name" class="input" autocomplete="off" bind:value={details.name} aria-invalid={!!problems.name} aria-describedby={problems.name && 'name-problem'} />{@render problem('name')}</label>
					<label class="field">Mobile number<input id="mobile" class="input num" type="tel" autocomplete="off" placeholder="0917 123 4567" bind:value={details.mobile} aria-invalid={!!problems.mobile} aria-describedby={problems.mobile && 'mobile-problem'} />{@render problem('mobile')}</label>
					{#if details.way === 'delivery'}<label class="field sm:col-span-2">Address<textarea id="address" class="textarea w-full" rows="2" autocomplete="off" placeholder="House number, street, city" bind:value={details.address} aria-invalid={!!problems.address} aria-describedby={problems.address && 'address-problem'}></textarea>{@render problem('address')}</label>{/if}
				</div>
			</fieldset>
			<fieldset>
				<legend class="text-xl font-bold">How do you want to pay?</legend>
				<div class="mt-3 grid gap-3 sm:grid-cols-3">{#each Object.entries(PAYMENTS) as [id, label] (id)}{@render option('payment', id, label, payNote(id as Payment), id === 'cash' && !cash)}{/each}</div>
				<div class="mt-2">{@render problem('payment')}</div>
			</fieldset>
		</div>
		<section class="rounded-box bg-base-200 p-5" aria-labelledby="summary">
			<h2 id="summary" class="text-xl!">Your order</h2>
			<ul class="num mt-3 grid gap-2">{#each lines as { p, qty } (p.slug)}<li class="flex justify-between gap-4"><span>{qty} × {p.name}</span><span>{peso(p.price * qty)}</span></li>{/each}</ul>
			<dl class="num mt-4 grid gap-2 border-t border-base-300 pt-4">
				<div class="flex justify-between gap-4"><dt>{WAYS[details.way]}</dt><dd>{cost.delivery ? peso(cost.delivery) : 'Free'}</dd></div>
				{#if cost.dueLater}<div class="flex justify-between gap-4"><dt>Due when pre-orders come out</dt><dd>{peso(cost.dueLater)}</dd></div>{/if}
				<div class="flex items-baseline justify-between gap-4" aria-live="polite"><dt class="font-semibold">{cost.dueLater ? 'Due now' : 'Total'}</dt><dd class="text-3xl font-extrabold">{peso(cost.dueNow)}</dd></div>
			</dl>
			{#if problems.cart}<p role="alert" tabindex="-1" class="mt-4 font-semibold text-error">{problems.cart}</p>{/if}
			<button class="btn btn-primary mt-4 w-full" aria-disabled={sending}>{sending ? 'Placing your order…' : details.payment === 'cash' ? 'Place order' : `Pay ${peso(cost.dueNow)}`}</button>
			<a href={resolve('/cart')} class="link mt-2 flex min-h-11 items-center justify-center">Change the cart</a>
		</section>
	</form>
{/if}
