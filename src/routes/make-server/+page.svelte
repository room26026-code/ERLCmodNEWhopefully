<script lang="ts">
	import LoaderCircle from '@lucide/svelte/icons/loader-circle';
	import { enhance } from '$app/forms';
	import Meta from '$lib/components/Meta.svelte';

	let { data, form } = $props();

	let submitting = $state(false);
	let created = $state<{ name: string; code: string } | null>(null);
</script>

<Meta title="Make a Server - ERLCmod" description="Create a new ERLCmod server." />

<section class="mx-auto max-w-350 px-6 py-16">
	<h1 class="text-4xl font-bold tracking-[-0.03em]">Make a server</h1>
	<p class="mt-3 text-muted">Create a new server and share the join code with your community.</p>

	<div class="mt-10 max-w-xl">
		<form
			method="POST"
			use:enhance={() => {
				submitting = true;
				return async ({ result }) => {
					submitting = false;
					if (result.type === 'success' && result.data?.joinCode) {
						created = { name: result.data.serverName, code: result.data.joinCode };
					}
				};
			}}
		>
			<label for="name" class="mb-1.5 block text-sm font-medium">Server name</label>
			<input
				id="name"
				name="name"
				type="text"
				required
				placeholder="My Awesome Community"
				class="w-full rounded-lg border border-line bg-bg px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-muted focus:border-white/30 focus:ring-0"
			/>

			<label for="joinCode" class="mt-4 mb-1.5 block text-sm font-medium">
				Join code <span class="text-muted">(optional)</span>
			</label>
			<input
				id="joinCode"
				name="joinCode"
				type="text"
				placeholder="Auto-generated if left blank"
				class="w-full rounded-lg border border-line bg-bg px-3.5 py-2.5 text-sm uppercase outline-none transition-colors placeholder:text-muted placeholder:normal-case focus:border-white/30 focus:ring-0"
			/>
			<p class="mt-1.5 text-xs text-muted">Customize a code for others to join your server.</p>

			<button
				type="submit"
				disabled={submitting}
				class="mt-5 flex h-11 items-center justify-center gap-2.5 rounded-lg bg-white px-6 text-sm font-semibold text-black transition-colors hover:bg-white/85 disabled:bg-white/35 disabled:text-black/55"
			>
				{#if submitting}
					<LoaderCircle class="h-4 w-4 animate-spin" />
					Creating
				{:else}
					Create server
				{/if}
			</button>

			{#if form?.message}
				<p class="mt-4 text-sm text-red-400">{form.message}</p>
			{/if}
		</form>

		{#if created}
			<div class="mt-8 rounded-xl border border-green-500/30 bg-green-500/10 p-6">
				<p class="text-sm font-medium text-green-300">Server created!</p>
				<p class="mt-2 text-sm text-muted">
					Share this join code so others can join <strong>{created.name}</strong>:
				</p>
				<p class="mt-3 font-mono text-2xl font-bold tracking-widest text-white">{created.code}</p>
				<a
					href="/welcome"
					class="mt-5 inline-flex rounded-lg border border-line bg-surface px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-white/8"
				>
					Back to welcome
				</a>
			</div>
		{/if}

		{#if data.myServers.length}
			<div class="mt-10">
				<h2 class="text-lg font-semibold">Your existing servers</h2>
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
	</div>
</section>
