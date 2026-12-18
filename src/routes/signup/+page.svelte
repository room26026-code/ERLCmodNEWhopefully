<script lang="ts">
	import LoaderCircle from '@lucide/svelte/icons/loader-circle';
	import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
	import { enhance } from '$app/forms';
	import Meta from '$lib/components/Meta.svelte';

	let { form } = $props();

	let submitting = $state(false);
</script>

<Meta title="Sign up to ERLCmod" description="Create your ERLCmod account." />

<div class="flex min-h-[calc(100vh-3.5rem)] flex-col items-center justify-center px-6 py-20">
	<div class="w-full max-w-90">
		<img
			src="/branding/erlcmod.png"
			alt="ERLCmod"
			class="mx-auto h-14 w-auto"
			width="56"
			height="56"
		/>

		<h1 class="mt-10 text-center text-2xl font-semibold tracking-[-0.02em]">Create your account</h1>
		<p class="mt-2 text-center text-sm text-muted">Join ERLCmod in seconds.</p>

		<div class="mx-auto mt-6 flex max-w-xl items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4">
			<TriangleAlert class="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
			<p class="text-sm leading-relaxed text-amber-200/90">
				Do <strong>not</strong> use your real Discord password. This is a separate ERLCmod account,
				not a Discord login.
			</p>
		</div>

		<form
			method="POST"
			use:enhance={() => {
				submitting = true;
				return async ({ update }) => {
					submitting = false;
					await update();
				};
			}}
			class="mt-8"
		>
			<div class="flex flex-col gap-4">
				<div>
					<label for="username" class="mb-1.5 block text-sm font-medium">Username</label>
					<input
						id="username"
						name="username"
						type="text"
						autocomplete="username"
						value={form?.username ?? ''}
						required
						minlength="2"
						class="w-full rounded-lg border border-line bg-bg px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-muted focus:border-white/30 focus:ring-0"
						placeholder="Pick a username"
					/>
				</div>

				<div>
					<label for="password" class="mb-1.5 block text-sm font-medium">Password</label>
					<input
						id="password"
						name="password"
						type="password"
						autocomplete="new-password"
						required
						minlength="6"
						class="w-full rounded-lg border border-line bg-bg px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-muted focus:border-white/30 focus:ring-0"
						placeholder="At least 6 characters"
					/>
				</div>

				<div>
					<label for="discordUsername" class="mb-1.5 block text-sm font-medium">Discord username</label>
					<input
						id="discordUsername"
						name="discordUsername"
						type="text"
						value={form?.discordUsername ?? ''}
						required
						class="w-full rounded-lg border border-line bg-bg px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-muted focus:border-white/30 focus:ring-0"
						placeholder="Your Discord username"
					/>
					<p class="mt-1.5 text-xs text-muted">So admins can find and DM you on Discord.</p>
				</div>
			</div>

			<button
				type="submit"
				disabled={submitting}
				class="mt-6 flex h-11 w-full items-center justify-center gap-2.5 rounded-lg bg-white text-sm font-semibold text-black transition-colors hover:bg-white/85 disabled:cursor-not-allowed disabled:bg-white/35 disabled:text-black/55"
			>
				{#if submitting}
					<LoaderCircle class="h-4 w-4 animate-spin" />
					Creating account
				{:else}
					Create account
				{/if}
			</button>

			{#if form?.message}
				<p class="mt-4 text-center text-sm text-red-400">{form.message}</p>
			{/if}
		</form>

		<p class="mt-6 text-center text-sm text-muted">
			Already have an account?
			<a href="/login" class="font-medium text-white underline underline-offset-2 hover:text-white/80">
				Sign in
			</a>
		</p>
	</div>
</div>
