<script lang="ts">
	import ImagePlus from '@lucide/svelte/icons/image-plus';
	import Plus from '@lucide/svelte/icons/plus';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { toast } from '$lib/toast.svelte';
	import type { LoginContent } from '$lib/server/login-content';

	let { content }: { content: LoginContent } = $props();

	let messageText = $state('');
	let uploading = $state(false);
	let adding = $state(false);
	let clearing = $state(false);
	let deletingId = $state<string | null>(null);
</script>

<div class="rounded-xl border border-line bg-surface">
	<div class="border-b border-line px-6 py-5">
		<h2 class="font-semibold">Login page content</h2>
		<p class="mt-1 text-sm text-muted">
			Manage the messages and banner shown on the login page side panel.
		</p>
	</div>

	<div class="space-y-6 px-6 py-5">
		<div>
			<h3 class="text-sm font-semibold">Messages</h3>
			<form
				method="POST"
				action="?/addMessage"
				use:enhance={() => {
					adding = true;
					return async ({ result }) => {
						adding = false;
						if (result.type === 'failure') {
							toast(String(result.data?.message ?? 'Could not add message.'), 'error');
							return;
						}
						messageText = '';
						await invalidateAll();
						toast('Message added.', 'success');
					};
				}}
				class="mt-3 flex gap-2"
			>
				<input
					type="text"
					name="text"
					bind:value={messageText}
					placeholder="Enter a message..."
					class="flex-1 rounded-lg border border-line bg-white/5 px-4 py-2 text-sm outline-none transition-colors placeholder:text-muted focus:border-white/25"
				/>
				<button
					type="submit"
					disabled={adding || !messageText.trim()}
					class="flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-bg transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-60"
				>
					<Plus class="h-4 w-4" />
					Add
				</button>
			</form>

			{#if content.messages.length}
				<ul class="mt-3 space-y-2">
					{#each content.messages as message (message.id)}
						<li class="flex items-start gap-3 rounded-lg border border-line bg-white/5 p-3">
							<p class="flex-1 text-sm">{message.text}</p>
							<form
								method="POST"
								action="?/deleteMessage"
								use:enhance={() => {
									deletingId = message.id;
									return async ({ result }) => {
										deletingId = null;
										if (result.type === 'failure') {
											toast('Could not delete message.', 'error');
											return;
										}
										await invalidateAll();
										toast('Message deleted.', 'success');
									};
								}}
							>
								<input type="hidden" name="id" value={message.id} />
								<button
									type="submit"
									disabled={deletingId === message.id}
									aria-label="Delete message"
									class="rounded-md p-1.5 text-muted transition-colors hover:bg-red-500/10 hover:text-red-400 disabled:opacity-60"
								>
									<Trash2 class="h-4 w-4" />
								</button>
							</form>
						</li>
					{/each}
				</ul>
			{/if}
		</div>

		<div class="border-t border-line pt-5">
			<h3 class="text-sm font-semibold">Banner</h3>

			{#if content.banner}
				<div class="mt-3 overflow-hidden rounded-lg border border-line">
					<img src="/api/login-banner" alt="Current banner" class="w-full" />
				</div>
				<form
					method="POST"
					action="?/clearBanner"
					use:enhance={() => {
						clearing = true;
						return async ({ result }) => {
							clearing = false;
							if (result.type === 'failure') {
								toast('Could not remove banner.', 'error');
								return;
							}
							await invalidateAll();
							toast('Banner removed.', 'success');
						};
					}}
				>
					<button
						type="submit"
						disabled={clearing}
						class="mt-3 flex items-center gap-2 rounded-lg border border-line bg-white/5 px-4 py-2 text-sm font-semibold transition-colors hover:bg-red-500/10 hover:text-red-400 disabled:opacity-60"
					>
						<Trash2 class="h-4 w-4" />
						Remove banner
					</button>
				</form>
			{:else}
				<form
					method="POST"
					action="?/uploadBanner"
					enctype="multipart/form-data"
					use:enhance={() => {
						uploading = true;
						return async ({ result }) => {
							uploading = false;
							if (result.type === 'failure') {
								toast(String(result.data?.message ?? 'Could not upload banner.'), 'error');
								return;
							}
							await invalidateAll();
							toast('Banner uploaded.', 'success');
						};
					}}
					class="mt-3"
				>
					<label
						class="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-line px-4 py-8 text-sm text-muted transition-colors hover:border-white/25 hover:bg-white/5"
					>
						<ImagePlus class="h-5 w-5" />
						{uploading ? 'Uploading...' : 'Click to upload a banner image'}
						<input
							type="file"
							name="banner"
							accept="image/png,image/jpeg,image/webp"
							class="sr-only"
							onchange={(event) => {
								const form = (event.currentTarget as HTMLInputElement).closest('form');
								if (form && (event.currentTarget as HTMLInputElement).files?.[0]) form.requestSubmit();
							}}
						/>
					</label>
				</form>
			{/if}
		</div>
	</div>
</div>
