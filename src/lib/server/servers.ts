import { randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { saveLocalSettings } from './settings-store';

export interface ServerEntry {
	id: string;
	name: string;
	joinCode: string;
	ownerId: string;
	members: string[];
	createdAt: number;
}

const cacheDir = '.cache';
const serversFile = join(cacheDir, 'servers.json');

let servers: ServerEntry[] = [];

function restore() {
	try {
		const raw = JSON.parse(readFileSync(serversFile, 'utf8')) as ServerEntry[];
		servers = raw.map((s) => ({ ...s, members: s.members ?? [] }));
	} catch {
		return;
	}
}

function persist() {
	try {
		mkdirSync(cacheDir, { recursive: true });
		writeFileSync(serversFile, JSON.stringify(servers), { mode: 0o600 });
	} catch (cause) {
		console.warn('Servers could not be written:', cause);
	}
}

restore();

function normalizeCode(code: string): string {
	return code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function createServer(name: string, ownerId: string, customCode?: string): ServerEntry {
	const code = normalizeCode(customCode || '') || randomBytes(4).toString('hex').toUpperCase();
	const server: ServerEntry = {
		id: randomBytes(8).toString('hex'),
		name: name.trim() || 'Untitled Server',
		joinCode: code,
		ownerId,
		members: [ownerId],
		createdAt: Date.now()
	};
	servers = [...servers, server];
	persist();

	seedDefaultSettings(server.id, ownerId);
	return server;
}

function seedDefaultSettings(serverId: string, ownerId: string): void {
	saveLocalSettings(serverId, {
		staff_management: {
			role: [ownerId],
			admin_role: [ownerId],
			management_role: [ownerId],
			enabled: true,
			channel: 'ch-requests',
			loa_role: []
		},
		shift_management: {
			enabled: true,
			channel: 'ch-shifts',
			quota: 14400
		},
		customisation: { prefix: '>' },
		punishments: { channel: 'ch-punishments', enabled: true },
		erm_log_channel: 'ch-logs',
		sessions: { channel_id: 'ch-sessions' },
		onboarding: { completed: false, skipped: [] }
	});
}

export function findServerByCode(code: string): ServerEntry | null {
	return servers.find((s) => s.joinCode === normalizeCode(code)) ?? null;
}

export function getServerById(id: string): ServerEntry | null {
	return servers.find((s) => s.id === id) ?? null;
}

export function getServersByOwner(ownerId: string): ServerEntry[] {
	return servers.filter((s) => s.ownerId === ownerId);
}

export function getServersForMember(userId: string): ServerEntry[] {
	return servers.filter((s) => s.members.includes(userId));
}

export function joinServer(code: string, userId: string): ServerEntry | { error: string } {
	const server = findServerByCode(code);
	if (!server) return { error: 'Invalid join code.' };
	if (server.members.includes(userId)) return { error: 'You are already a member of this server.' };

	const updated = { ...server, members: [...server.members, userId] };
	servers = servers.map((s) => (s.id === server.id ? updated : s));
	persist();
	return updated;
}

export function setJoinCode(serverId: string, ownerId: string, newCode: string): ServerEntry | { error: string } {
	const server = getServerById(serverId);
	if (!server) return { error: 'Server not found.' };
	if (server.ownerId !== ownerId) return { error: 'Only the owner can change the join code.' };

	const code = normalizeCode(newCode);
	if (!code) return { error: 'Join code cannot be empty.' };
	if (code.length < 4) return { error: 'Join code must be at least 4 characters.' };
	if (servers.some((s) => s.id !== serverId && s.joinCode === code)) return { error: 'That join code is already taken.' };

	const updated = { ...server, joinCode: code };
	servers = servers.map((s) => (s.id === server.id ? updated : s));
	persist();
	return updated;
}
