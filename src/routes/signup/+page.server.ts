import { fail, redirect } from '@sveltejs/kit';
import { sessionCookie, sessionMaxAge, createSessionToken } from '$lib/server/session';
import { createUser } from '$lib/server/account';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (await locals.session) redirect(303, '/welcome');
	return {};
};

export const actions: Actions = {
	default: async ({ cookies, request }) => {
		const data = await request.formData();
		const username = data.get('username')?.toString() ?? '';
		const password = data.get('password')?.toString() ?? '';
		const discordUsername = data.get('discordUsername')?.toString() ?? '';

		const result = createUser(username, password, discordUsername);
		if ('error' in result) {
			return fail(400, { message: result.error, username, discordUsername });
		}

		const token = createSessionToken(result.id);
		cookies.set(sessionCookie, token, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			maxAge: sessionMaxAge
		});

		redirect(303, '/welcome');
	}
};
