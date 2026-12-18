import { redirect, type Cookies } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { getAccount } from './account';

export const sessionCookie = env.ENVIRONMENT === 'staging' ? 'authTokenStaging' : 'authToken';
export const returnCookie = 'authReturn';
export const sessionMaxAge = 30 * 24 * 60 * 60;
export const afterLogin = '/welcome';

export interface SessionUser {
	id: string;
	discordId: string;
	username: string;
	avatar: string;
	discordUsername: string;
	isAdmin: boolean;
}

interface SessionEntry {
	userId: string;
	createdAt: number;
}

const cacheDir = '.cache';
const sessionsFile = `${cacheDir}/.sessions.json`;
const revoked = new Set<string>();
const sessions = new Map<string, SessionEntry>();

function restore() {
	try {
		const data = JSON.parse(readFileSync(sessionsFile, 'utf8')) as Record<string, SessionEntry>;
		for (const [token, entry] of Object.entries(data)) {
			sessions.set(token, entry);
		}
	} catch {
		return;
	}
}

function persist() {
	try {
		mkdirSync(cacheDir, { recursive: true });
		writeFileSync(sessionsFile, JSON.stringify(Object.fromEntries(sessions)), {
			mode: 0o600
		});
	} catch {
		return;
	}
}

restore();

export function createSessionToken(userId: string): string {
	const token = randomBytes(32).toString('hex');
	sessions.set(token, { userId, createdAt: Date.now() });
	persist();
	return token;
}

export async function getSession(
	token: string
): Promise<SessionUser | 'invalid' | null> {
	if (revoked.has(token)) return 'invalid';

	const entry = sessions.get(token);
	if (!entry) return 'invalid';

	const account = getAccount(entry.userId);
	if (!account) return 'invalid';

	return {
		id: account.id,
		discordId: '',
		username: account.username,
		avatar: '',
		discordUsername: account.discordUsername,
		isAdmin: account.isAdmin
	};
}

export function safeReturnTo(path: string | null | undefined): string {
	if (!path || !path.startsWith('/')) return afterLogin;
	if (path.startsWith('//') || path.startsWith('/\\')) return afterLogin;
	return path;
}

function loginRedirect(url: URL): never {
	redirect(303, `/login?returnTo=${encodeURIComponent(url.pathname)}`);
}

export function requireToken(locals: App.Locals, url: URL): string {
	if (!locals.token) loginRedirect(url);
	return locals.token;
}

export async function requireUser(locals: App.Locals, url: URL): Promise<SessionUser> {
	if (!locals.token) loginRedirect(url);

	const user = await locals.session;
	if (!user) loginRedirect(url);

	return user;
}

export function dropSession(_token: string) {}

export function revokeSession(token: string) {
	sessions.delete(token);
	revoked.add(token);
	persist();
}

export function isRevoked(token: string): boolean {
	return revoked.has(token);
}

export function isStaleStatus(status: number): boolean {
	return status === 401;
}

export function noteUnauthorized(token: string, status: number): boolean {
	if (!token || !isStaleStatus(status)) return false;
	revokeSession(token);
	return true;
}

export function sessionCookieScopes({ hostname }: URL): Parameters<Cookies['delete']>[1][] {
	if (/^(localhost|[\d.]+|\[.+])$/.test(hostname)) return [{ path: '/' }];

	return [{ path: '/' }, { path: '/', domain: hostname.split('.').slice(-2).join('.') }];
}

export function clearSessionCookie(cookies: Cookies, url: URL) {
	for (const scope of sessionCookieScopes(url)) cookies.delete(sessionCookie, scope);
}
