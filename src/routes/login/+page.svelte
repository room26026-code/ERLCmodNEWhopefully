<script lang="ts">
	import LoaderCircle from '@lucide/svelte/icons/loader-circle';
	import { enhance } from '$app/forms';
	import Meta from '$lib/components/Meta.svelte';

	let { data, form } = $props();

	let submitting = $state(false);
</script>

<Meta title="Sign in to ERLCmod" description="Sign in to manage your ERLCmod servers." />

<div class="grid min-h-[calc(100vh-3.5rem)] lg:grid-cols-2">
	<section class="flex flex-col items-center justify-center px-6 py-20">
		<div class="w-full max-w-90">
			<img
				src="/branding/erlcmod.png"
				alt="ERLCmod"
				class="mx-auto h-14 w-auto"
				width="56"
				height="56"
			/>

			<h1 class="mt-10 text-center text-2xl font-semibold tracking-[-0.02em]">Sign in to ERLCmod</h1>
			<p class="mt-2 text-center text-sm text-muted">Enter your username and password.</p>

			<form
				method="POST"
				use:enhance={() => {
					submitting = true;
					return async ({ update }) => {
						submitting = false;
						await update();
					};
				}}
				class="relative mt-8"
			>
				<input type="hidden" name="returnTo" value={data.returnTo} />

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
							class="w-full rounded-lg border border-line bg-bg px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-muted focus:border-white/30 focus:ring-0"
							placeholder="Your username"
						/>
					</div>

					<div>
						<label for="password" class="mb-1.5 block text-sm font-medium">Password</label>
						<input
							id="password"
							name="password"
							type="password"
							autocomplete="current-password"
							required
							class="w-full rounded-lg border border-line bg-bg px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-muted focus:border-white/30 focus:ring-0"
							placeholder="Your password"
						/>
					</div>
				</div>

				<button
					type="submit"
					disabled={submitting}
					class="mt-6 flex h-11 w-full items-center justify-center gap-2.5 rounded-lg bg-white text-sm font-semibold text-black transition-colors hover:bg-white/85 disabled:cursor-not-allowed disabled:bg-white/35 disabled:text-black/55"
				>
					{#if submitting}
						<LoaderCircle class="h-4 w-4 animate-spin" />
						Signing in
					{:else}
						Sign in
					{/if}
				</button>

				{#if form?.message}
					<p class="mt-4 text-center text-sm text-red-400">{form.message}</p>
				{/if}
			</form>

			<p class="mt-6 text-center text-sm text-muted">
				Don't have an account?
				<a href="/signup" class="font-medium text-white underline underline-offset-2 hover:text-white/80">
					Sign up
				</a>
			</p>
		</div>
	</section>

	<div class="relative hidden overflow-hidden border-l border-line lg:block">
		{#if data.loginContent.banner}
			<img
				src="/api/login-banner"
				alt=""
				class="absolute inset-0 h-full w-full object-cover"
			/>
			<div class="absolute inset-0 bg-linear-to-t from-bg via-bg/75 to-bg/25"></div>
		{:else}
			<div class="absolute inset-0 bg-linear-to-br from-bg via-surface to-bg"></div>
		{/if}

		<div class="relative flex h-full flex-col justify-end p-12">
			{#if data.loginContent.messages.length}
				<div class="max-w-xl space-y-4">
					{#each data.loginContent.messages as message (message.id)}
						<p class="text-lg leading-relaxed font-light text-balance">{message.text}</p>
					{/each}
				</div>
			{/if}
		</div>
	</div>
</div>
