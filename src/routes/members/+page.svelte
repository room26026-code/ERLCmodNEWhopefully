<script lang="ts">
	import Copy from '@lucide/svelte/icons/copy';
	import Shield from '@lucide/svelte/icons/shield';
	import { fade } from 'svelte/transition';
	import Meta from '$lib/components/Meta.svelte';

	let { data } = $props();

	let copied = $state('');

	function copy(text: string) {
		navigator.clipboard.writeText(text);
		copied = text;
		setTimeout(() => (copied = ''), 2000);
	}

	function formatDate(ts: number): string {
		return new Date(ts).toLocaleDateString(undefined, {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	}
</script>

<Meta title="Members - ERLCmod" description="View all ERLCmod members." />

<section class="mx-auto max-w-350 px-6 py-16">
	<div class="flex items-center gap-3">
		<div class="flex h-10 w-10 items-center justify-center rounded-lg border border-line">
			<Shield class="h-5 w-5" strokeWidth={1.6} />
		</div>
		<div>
			<h1 class="text-2xl font-bold tracking-[-0.02em]">All Members</h1>
			<p class="text-sm text-muted">{data.members.length} registered member{data.members.length === 1 ? '' : 's'}</p>
		</div>
	</div>

	<div class="mt-8 overflow-hidden rounded-xl border border-line bg-surface">
		<table class="w-full">
			<thead>
				<tr class="border-b border-line text-left text-sm text-muted">
					<th class="px-4 py-3 font-medium">Username</th>
					<th class="px-4 py-3 font-medium">Discord Username</th>
					<th class="px-4 py-3 font-medium">Joined</th>
					<th class="px-4 py-3 font-medium text-right">Action</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-line">
				{#each data.members as member (member.username)}
					<tr class="transition-colors hover:bg-white/5">
						<td class="px-4 py-3 text-sm font-medium">
							{member.username}
							{#if member.isAdmin}
								<span class="ml-2 rounded bg-amber-500/20 px-1.5 py-0.5 text-xs font-medium text-amber-300">Admin</span>
							{/if}
						</td>
						<td class="px-4 py-3 text-sm">{member.discordUsername}</td>
						<td class="px-4 py-3 text-sm text-muted">{formatDate(member.createdAt)}</td>
						<td class="px-4 py-3 text-right">
							<button
								type="button"
								onclick={() => copy(member.discordUsername)}
								class="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted transition-colors hover:bg-white/5 hover:text-white"
							>
								<Copy class="h-3.5 w-3.5" />
								{#if copied === member.discordUsername}
									Copied
								{:else}
									Copy
								{/if}
							</button>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<p class="mt-4 text-sm text-muted">
		Copy a member's Discord username to find and DM them on Discord.
	</p>
</section>
