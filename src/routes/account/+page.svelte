<script lang="ts">
	import CircleUser from '@lucide/svelte/icons/circle-user';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { app } from '../../lib/app.svelte';
	import { STORE } from '../../lib/store';

	let busy = $state<'google' | 'guest'>();
	let problem = $state('');
	let sure = $state(false);

	const member = $derived(app.person && !app.person.guest);

	async function enter(how: 'google' | 'guest') {
		if (busy) return;
		busy = how;
		problem = await (how === 'google' ? app.signIn() : app.guest());
		busy = undefined;
		// Closing Google's window is not a problem, but nobody is signed in then.
		if (problem || !app.person || (how === 'google' && app.person.guest)) return;
		const from = page.url.searchParams.get('from');
		if (from === 'checkout') await goto(resolve('/checkout'));
		else if (from === 'orders') await goto(resolve('/orders'));
	}
	async function leave() {
		sure = false;
		await app.signOut();
	}
</script>

<svelte:head><title>{app.person ? 'Your account' : 'Sign in'} | {STORE}</title></svelte:head>

{#snippet google()}
	<button class="btn btn-primary w-full" onclick={() => enter('google')} aria-disabled={!!busy}>{busy === 'google' ? 'Waiting for Google…' : 'Sign in with Google'}</button>
{/snippet}

<h1 class="text-center">{app.person ? 'Your account' : app.known ? 'Sign in' : 'Account'}</h1>
{#if problem}<p role="alert" class="mt-3 text-center font-semibold text-error">{problem}</p>{/if}

{#if !app.known}
	<p class="mt-4 text-center text-lg" role="status">Checking if you’re signed in…</p>
{:else if app.person}
	<section class="mx-auto mt-6 max-w-xl rounded-box border border-base-300 p-5">
		<div class="flex items-center gap-4">
			{#if member}<span class="grid size-12 flex-none place-items-center rounded-full bg-primary text-xl font-bold text-primary-content" aria-hidden="true">{app.person.name.charAt(0).toUpperCase()}</span>{:else}<CircleUser class="size-12 flex-none" strokeWidth={1.5} />{/if}
			<div class="min-w-0"><p class="truncate text-xl font-bold">{app.person.name}</p><p>{member ? 'Signed in with Google' : 'Guest mode'}</p></div>
		</div>
		<p class="mt-4">{member ? 'Your orders show up on any device where you sign in.' : 'Only this browser can show your orders. Sign in with Google to keep them.'}</p>
		<div class="mt-5 grid gap-3">
			{#if !member}{@render google()}{/if}
			<a href={resolve('/orders')} class="btn w-full">See your orders</a>
			{#if member}<button class="btn w-full" onclick={leave}>Sign out</button>
			{:else if !sure}<button class="btn w-full" onclick={() => (sure = true)}>Leave guest mode</button>
			{:else}
				<p class="mt-2 font-semibold">You won’t be able to see your guest orders again. Leave anyway?</p>
				<div class="grid gap-3 sm:grid-cols-2"><button class="btn btn-error" onclick={leave}>Leave guest mode</button><button class="btn" onclick={() => (sure = false)}>Stay</button></div>
			{/if}
		</div>
	</section>
{:else}
	<div class="mx-auto mt-6 grid max-w-4xl gap-5 md:grid-cols-2">
		<section class="flex flex-col rounded-box border border-base-300 p-5">
			<h2>With Google</h2>
			<p class="mt-2 mb-5">Your orders follow you to any device. We get your name and email from Google, never your password.</p>
			<div class="mt-auto">{@render google()}</div>
		</section>
		<section class="flex flex-col rounded-box border border-base-300 p-5">
			<h2>As a guest</h2>
			<p class="mt-2 mb-5">The quickest way to try the store. No name or email, but only this browser can show your orders.</p>
			<button class="btn mt-auto w-full" onclick={() => enter('guest')} aria-disabled={!!busy}>{busy === 'guest' ? 'One moment…' : 'Continue as a guest'}</button>
		</section>
	</div>
{/if}
