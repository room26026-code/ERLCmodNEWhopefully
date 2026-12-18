import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export interface Account {
	id: string;
	username: string;
	passwordHash: string;
	passwordSalt: string;
	discordUsername: string;
	isAdmin: boolean;
	createdAt: number;
}

const adminUsername = 'mish';
const cacheDir = '.cache';
const usersFile = join(cacheDir, 'users.json');

const users = new Map<string, Account>();
const usernameIndex = new Map<string, string>();

function restore() {
	try {
		const data = JSON.parse(readFileSync(usersFile, 'utf8')) as Account[];
		for (const account of data) {
			users.set(account.id, account);
			usernameIndex.set(account.username.toLowerCase(), account.id);
		}
	} catch {
		return;
	}
}

function persist() {
	try {
		mkdirSync(cacheDir, { recursive: true });
		writeFileSync(usersFile, JSON.stringify([...users.values()]), { mode: 0o600 });
	} catch (cause) {
		console.warn('Users could not be written:', cause);
	}
}

restore();

export function isAdmin(username: string): boolean {
	return username.toLowerCase() === adminUsername;
}

export function getAccount(id: string): Account | null {
	return users.get(id) ?? null;
}

export function createUser(
	username: string,
	password: string,
	discordUsername: string
): Account | { error: string } {
	const trimmed = username.trim();
	if (!trimmed) return { error: 'Username is required.' };
	if (trimmed.length < 2) return { error: 'Username must be at least 2 characters.' };
	if (password.length < 6) return { error: 'Password must be at least 6 characters.' };
	if (!discordUsername.trim()) return { error: 'Discord username is required.' };
	if (usernameIndex.has(trimmed.toLowerCase())) return { error: 'That username is taken.' };

	const salt = randomBytes(16).toString('hex');
	const hash = scryptSync(password, salt, 64).toString('hex');
	const id = randomBytes(12).toString('hex');

	const account: Account = {
		id,
		username: trimmed,
		passwordHash: hash,
		passwordSalt: salt,
		discordUsername: discordUsername.trim(),
		isAdmin: isAdmin(trimmed),
		createdAt: Date.now()
	};

	users.set(id, account);
	usernameIndex.set(trimmed.toLowerCase(), id);
	persist();
	return account;
}

export function verifyUser(username: string, password: string): Account | null {
	const id = usernameIndex.get(username.trim().toLowerCase());
	if (!id) return null;

	const account = users.get(id);
	if (!account) return null;

	const hash = scryptSync(password, account.passwordSalt, 64);
	const expected = Buffer.from(account.passwordHash, 'hex');
	const actual = Buffer.from(hash);

	if (expected.length !== actual.length) return null;
	if (!timingSafeEqual(expected, actual)) return null;

	return account;
}

export function getAllUsers(): Array<{
	username: string;
	discordUsername: string;
	isAdmin: boolean;
	createdAt: number;
}> {
	return [...users.values()]
		.map((a) => ({
			username: a.username,
			discordUsername: a.discordUsername,
			isAdmin: a.isAdmin,
			createdAt: a.createdAt
		}))
		.sort((a, b) => a.createdAt - b.createdAt);
}
