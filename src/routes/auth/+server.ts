import { redirect } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import {
	clearSessionCookie,
	returnCookie,
	safeReturnTo,
	sessionCookie,
	sessionMaxAge
} from '$lib/server/session';
import type { RequestHandler } from './$types';

const clientId = env.DISCORD_CLIENT_ID || '978662093408591912';
const tokenUrl = 'https://discord.com/api/oauth2/token';

function withNotice(path: string, origin: string): string {
	const target = new URL(path, origin);
	target.searchParams.set('login', 'success');
	return `${target.pathname}${target.search}`;
}

export const GET: RequestHandler = async ({ url, cookies }) => {
	const code = url.searchParams.get('code') ?? '';
	const returnTo = safeReturnTo(cookies.get(returnCookie));
	cookies.delete(returnCookie, { path: '/' });

	if (!code) redirect(303, '/?error=login');

	let tokenResponse: Response;
	try {
		tokenResponse = await fetch(tokenUrl, {
			method: 'POST',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
			body: new URLSearchParams({
				client_id: clientId,
				client_secret: env.DISCORD_CLIENT_SECRET ?? '',
				grant_type: 'authorization_code',
				code,
				redirect_uri: `${url.origin}/auth`
			}),
			signal: AbortSignal.timeout(5000)
		});
	} catch {
		redirect(303, '/?error=login');
	}

	if (!tokenResponse.ok) redirect(303, '/?error=login');

	const tokenBody = (await tokenResponse.json().catch(() => null)) as { access_token?: string };
	const accessToken = tokenBody?.access_token;
	if (!accessToken) redirect(303, '/?error=login');

	clearSessionCookie(cookies, url);
	cookies.set(sessionCookie, accessToken, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		maxAge: sessionMaxAge
	});

	redirect(303, withNotice(returnTo, url.origin));
};
