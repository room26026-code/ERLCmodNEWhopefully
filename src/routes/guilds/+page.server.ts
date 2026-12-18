import { env } from '$env/dynamic/private';
import { getGuilds } from '$lib/server/guilds';
import { requireToken, sessionCookie } from '$lib/server/session';
import type { Actions, PageServerLoad } from './$types';

export const prerender = false;

export const load: PageServerLoad = ({ locals, url }) => {
	const token = requireToken(locals, url);

	return {
		username: locals.session.then((user) => user?.username ?? ''),
		guilds: getGuilds(token),
		affiliates: Promise.resolve([]),
		wait: 0
	};
};

export const actions: Actions = {
	refresh: async ({ cookies }) => {
		return { refreshed: 0, wait: 0 };
	},

	pin: async ({ cookies }) => {
		return { pinned: false };
	}
};
