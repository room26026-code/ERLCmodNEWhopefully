import { fail, redirect } from '@sveltejs/kit';
import { returnCookie, safeReturnTo, sessionCookie, sessionMaxAge, createSessionToken } from '$lib/server/session';
import { verifyUser } from '$lib/server/account';
import { getLoginContent } from '$lib/server/login-content';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const returnTo = safeReturnTo(url.searchParams.get('returnTo'));
	if (await locals.session) redirect(303, returnTo);

	return { returnTo, loginContent: getLoginContent() };
};

export const actions: Actions = {
	default: async ({ cookies, request, url }) => {
		const data = await request.formData();
		const username = data.get('username')?.toString() ?? '';
		const password = data.get('password')?.toString() ?? '';
		const returnTo = safeReturnTo(data.get('returnTo')?.toString());

		if (!username.trim() || !password) {
			return fail(400, { message: 'Enter your username and password.', username });
		}

		const account = verifyUser(username, password);
		if (!account) {
			return fail(401, { message: 'Wrong username or password.', username });
		}

		cookies.set(returnCookie, returnTo, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			maxAge: 600
		});

		const token = createSessionToken(account.id);
		cookies.set(sessionCookie, token, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			maxAge: sessionMaxAge
		});

		redirect(303, returnTo);
	}
};
