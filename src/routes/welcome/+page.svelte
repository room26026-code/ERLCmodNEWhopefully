<script lang="ts">
	import Compass from '@lucide/svelte/icons/compass';
	import LogIn from '@lucide/svelte/icons/log-in';
	import Plus from '@lucide/svelte/icons/plus';
	import Shield from '@lucide/svelte/icons/shield';
	import { enhance } from '$app/forms';
	import Meta from '$lib/components/Meta.svelte';

	let { data, form } = $props();

	let joinCode = $state('');
	let joinResult = $state<string | null>(null);
	let joinError = $state(false);
	let submitting = $state(false);
</script>

<Meta title="Welcome to ERLCmod" description="Choose how you want to get started." />

<section class="mx-auto max-w-350 px-6 py-16">
	<h1 class="text-4xl font-bold tracking-[-0.03em]">Welcome to ERLCmod</h1>
	<p class="mt-3 text-muted">How would you like to get started?</p>

	<div class="mt-10 grid gap-6 sm:grid-cols-3">
		<a
			href="/make-server"
			class="group flex flex-col gap-4 rounded-xl border border-line bg-surface p-6 transition-colors hover:border-white/20 hover:bg-white/5"
		>
			<div class="flex h-12 w-12 items-center justify-center rounded-lg border border-line bg-bg">
				<Plus class="h-6 w-6" strokeWidth={1.6} />
			</div>
			<div>
				<h2 class="text-lg font-semibold">Make a server</h2>
				<p class="mt-1 text-sm text-muted">Create a new server and get a join code to share.</p>
			</div>
		</a>

		<div class="flex flex-col gap-4 rounded-xl border border-line bg-surface p-6">
			<div class="flex h-12 w-12 items-center justify-center rounded-lg border border-line bg-bg">
				<LogIn class="h-6 w-6" strokeWidth={1.6} />
			</div>
			<div>
				<h2 class="text-lg font-semibold">Join a server</h2>
				<p class="mt-1 text-sm text-muted">Enter a join code to join an existing server.</p>
			</div>

			<form
				method="POST"
				action="/welcome?/join"
				use:enhance={() => {
					submitting = true;
					return async ({ result }) => {
						submitting = false;
						if (result.type === 'success') {
							joinResult = result.data?.message ?? 'Joined!';
							joinError = false;
						} else if (result.type === 'failure') {
							joinResult = result.data?.message ?? 'Invalid code.';
							joinError = true;
						}
					};
				}}
				class="mt-2"
			>
				<div class="flex gap-2">
					<input
						name="joinCode"
						bind:value={joinCode}
						type="text"
						placeholder="Join code"
						class="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm uppercase outline-none transition-colors placeholder:text-muted placeholder:normal-case focus:border-white/30 focus:ring-0"
					/>
					<button
						type="submit"
						disabled={submitting || !joinCode.trim()}
						class="shrink-0 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-white/85 disabled:bg-white/35 disabled:text-black/55"
					>
						Join
					</button>
				</div>

				{#if joinResult}
					{#if joinError}
						<p class="mt-2 text-sm text-red-400">{joinResult}</p>
					{:else}
						<p class="mt-2 text-sm text-green-400">{joinResult}</p>
					{/if}
				{/if}
			</form>
		</div>

		<a
			href="/features"
			class="group flex flex-col gap-4 rounded-xl border border-line bg-surface p-6 transition-colors hover:border-white/20 hover:bg-white/5"
		>
			<div class="flex h-12 w-12 items-center justify-center rounded-lg border border-line bg-bg">
				<Compass class="h-6 w-6" strokeWidth={1.6} />
			</div>
			<div>
				<h2 class="text-lg font-semibold">Roaming</h2>
				<p class="mt-1 text-sm text-muted">Just explore. Look around without committing to a server.</p>
			</div>
		</a>
	</div>

	{#if data.isAdmin}
		<div class="mt-8">
			<a
				href="/members"
				class="inline-flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-5 py-2.5 text-sm font-semibold text-amber-200 transition-colors hover:bg-amber-500/20"
			>
				<Shield class="h-4 w-4" />
				View all members
			</a>
		</div>
	{/if}

	{#if data.myServers.length}
		<div class="mt-12">
			<h2 class="text-lg font-semibold">Your servers</h2>
			<div class="mt-4 flex flex-col gap-3">
				{#each data.myServers as server (server.id)}
					<div class="flex items-center justify-between rounded-lg border border-line bg-surface px-5 py-4">
						<div>
							<p class="font-medium">{server.name}</p>
							<p class="mt-0.5 text-sm text-muted">Join code: <span class="font-mono text-white">{server.joinCode}</span></p>
						</div>
					</div>
				{/each}
			</div>
		</div>
	{/if}
</section>
