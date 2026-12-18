import { redirect } from '@sveltejs/kit';
import { revokeSession, sessionCookie, clearSessionCookie } from '$lib/server/session';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ cookies, url }) => {
	const token = cookies.get(sessionCookie);
	if (token) revokeSession(token);

	clearSessionCookie(cookies, url);
	redirect(303, '/?logout=success');
};
