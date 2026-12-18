import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { env } from '$env/dynamic/private';
import { getAccount } from './account';
import { getServerById } from './servers';
import type { Channel, Role } from './discord';
import type {
	LogEntry,
	LogKind,
	Moderation,
	PanelServer,
	Shift,
	Snapshot,
	Priority,
	StaffRequest
} from './panel';
import type { PanelOptions } from './panel';

export function isLocal(): boolean {
	return !env.VITE_INTERNAL_URL;
}

const defaultChannels: Channel[] = [
	{ id: 'ch-general', name: 'general', type: 0, position: 0 },
	{ id: 'ch-staff', name: 'staff-commands', type: 0, position: 1 },
	{ id: 'ch-modlog', name: 'moderation-logs', type: 0, position: 2 },
	{ id: 'ch-punishments', name: 'punishments', type: 0, position: 3 },
	{ id: 'ch-sessions', name: 'sessions', type: 0, position: 4 },
	{ id: 'ch-shifts', name: 'shifts', type: 0, position: 5 },
	{ id: 'ch-logs', name: 'erm-logs', type: 0, position: 6 },
	{ id: 'ch-requests', name: 'staff-requests', type: 0, position: 7 },
	{ id: 'ch-announcements', name: 'announcements', type: 5, position: 8 },
	{ id: 'ch-verification', name: 'verification', type: 0, position: 9 }
];

export function getLocalRoles(guildId: string): Role[] {
	const server = getServerById(guildId);
	if (!server) return [];

	return server.members.map((memberId) => {
		const account = getAccount(memberId);
		const name = account?.username ?? 'Unknown';
		return {
			id: memberId,
			name,
			color: account?.isAdmin ? 0xff0000 : 0x3b82f6,
			position: account?.isAdmin ? 100 : 1,
			iconUrl: ''
		};
	});
}

export function getLocalChannels(): Channel[] {
	return defaultChannels;
}

const fallbackPunishments = ['Warning', 'Kick', 'Ban', 'BOLO'];
const fallbackShiftTypes = ['Default', 'Moderator', 'Administrator'];

export function getLocalOptions(level: number): PanelOptions {
	return {
		shiftTypes: fallbackShiftTypes,
		punishmentTypes: fallbackPunishments,
		presets: [
			{ name: 'Standard Warning', result: 'Warning', type: 'Warning', permissionLevel: 1 },
			{ name: 'RDM Warning', result: 'Warning', type: 'Warning', permissionLevel: 1 },
			{ name: 'NITRO Ban', result: 'Ban', type: 'Ban', permissionLevel: 2 },
			{ name: 'Exploit Ban', result: 'Ban', type: 'Ban', permissionLevel: 2 }
		],
		documentation: [
			{
				id: 'doc-rules',
				name: 'Server Rules',
				url: 'https://docs.google.com/document/d/rules',
				icon: '',
				level: 1
			},
			{
				id: 'doc-punishments',
				name: 'Punishment Guide',
				url: 'https://docs.google.com/document/d/punishments',
				icon: '',
				level: 1
			}
		].filter((entry) => entry.level <= level)
	};
}

const mockPlayers = [
	{ id: '1', name: 'Builderman', team: 'Civilian', permission: 'Normal' },
	{ id: '2', name: 'RobloxPlayer42', team: 'Police', permission: 'Normal' },
	{ id: '3', name: 'GuestUser99', team: 'Civilian', permission: 'Normal' },
	{ id: '4', name: 'SpeedDemon', team: 'Fire', permission: 'Normal' },
	{ id: '5', name: 'OfficerJoe', team: 'Police', permission: 'Normal' },
	{ id: '6', name: 'MedicSara', team: 'Fire', permission: 'Normal' },
	{ id: '7', name: 'TrollMaster', team: 'Civilian', permission: 'Normal' },
	{ id: '8', name: 'RoadDawg', team: 'DOT', permission: 'Normal' }
];

const mockVehicles = [
	{ name: 'Chevlon Corbeta 8 2023', owner: 'SpeedDemon', texture: '' },
	{ name: 'Falcon Heritage 2021', owner: 'RobloxPlayer42', texture: '' },
	{ name: 'AverageSedan 2015', owner: 'Builderman', texture: '' }
];

const now = () => Math.floor(Date.now() / 1000);

const cacheDir = '.cache';
const moderationsFile = join(cacheDir, 'moderations.json');
const staffLogsFile = join(cacheDir, 'staff-logs.json');

function loadJson<T>(path: string): T[] {
	try {
		return JSON.parse(readFileSync(path, 'utf8')) as T[];
	} catch {
		return [];
	}
}

function saveJson(path: string, data: unknown): void {
	try {
		mkdirSync(cacheDir, { recursive: true });
		writeFileSync(path, JSON.stringify(data), { mode: 0o600 });
	} catch (cause) {
		console.warn('Could not write', path, cause);
	}
}

const discordEpoch = 1_420_070_400_000;

function makeSnowflake(epoch: number): string {
	return String(BigInt(Math.max(0, epoch * 1000 - discordEpoch)) << 22n);
}

export interface LocalModerationEntry {
	id: string;
	snowflake: string;
	username: string;
	userId: string;
	type: string;
	reason: string;
	moderator: string;
	moderatorId: string;
	epoch: number;
	untilEpoch: number;
}

let localModerations: LocalModerationEntry[] = loadJson<LocalModerationEntry>(moderationsFile);

function persistModerations(): void {
	saveJson(moderationsFile, localModerations);
}

export function addLocalModeration(
	entry: Omit<LocalModerationEntry, 'id' | 'epoch' | 'snowflake'>
): LocalModerationEntry {
	const epoch = now();
	const created: LocalModerationEntry = {
		...entry,
		id: `mod-${Date.now()}`,
		snowflake: makeSnowflake(epoch),
		epoch
	};
	localModerations.unshift(created);
	persistModerations();
	return created;
}

export function deleteLocalModeration(id: string): boolean {
	const index = localModerations.findIndex((entry) => entry.id === id);
	if (index === -1) return false;
	localModerations.splice(index, 1);
	persistModerations();
	return true;
}

export function getLocalModerations(): LocalModerationEntry[] {
	return localModerations;
}

export interface ModerationQuery {
	skip: number;
	limit: number;
	type: string;
	username: string;
	userId: string;
	reason: string;
}

export interface ModerationPage {
	rows: Moderation[];
	total: number;
}

export function getLocalModerationPage(query: ModerationQuery): ModerationPage {
	let filtered = [...localModerations];

	if (query.type) {
		filtered = filtered.filter((entry) => entry.type === query.type);
	}
	if (query.username) {
		const term = query.username.toLowerCase();
		filtered = filtered.filter((entry) => entry.username.toLowerCase().includes(term));
	}
	if (query.userId) {
		filtered = filtered.filter((entry) => entry.userId === query.userId);
	}
	if (query.reason) {
		const term = query.reason.toLowerCase();
		filtered = filtered.filter((entry) => entry.reason.toLowerCase().includes(term));
	}

	const total = filtered.length;
	const rows = filtered.slice(query.skip, query.skip + query.limit).map((entry) => ({
		id: entry.id,
		snowflake: entry.snowflake,
		username: entry.username,
		userId: entry.userId,
		type: entry.type,
		reason: entry.reason,
		moderator: entry.moderator,
		moderatorId: entry.moderatorId,
		epoch: entry.epoch,
		untilEpoch: entry.untilEpoch
	}));

	return { rows, total };
}

export interface StaffLogEntry {
	id: string;
	kind: LogKind;
	timestamp: number;
	actor: string;
	actorId: string;
	subject: string;
	subjectId: string;
	detail: string;
}

let staffLogs: StaffLogEntry[] = loadJson<StaffLogEntry>(staffLogsFile);

function persistStaffLogs(): void {
	saveJson(staffLogsFile, staffLogs);
}

export function addStaffLog(
	actor: string,
	actorId: string,
	detail: string,
	subject = '',
	subjectId = '',
	kind: LogKind = 'commands'
): void {
	const entry: StaffLogEntry = {
		id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
		kind,
		timestamp: now(),
		actor,
		actorId,
		subject,
		subjectId,
		detail
	};
	staffLogs.unshift(entry);
	staffLogs = staffLogs.slice(0, 400);
	persistStaffLogs();
}

export function getStaffLogs(): StaffLogEntry[] {
	return staffLogs;
}

export function getLocalSnapshot(guildId: string, discordId: string): Snapshot {
	const server = getServerById(guildId);
	const serverName = server?.name ?? 'Unknown Server';

	const players = mockPlayers.slice(0, 5).map((p) => ({
		id: p.id,
		name: p.name,
		team: p.team,
		permission: p.permission as 'Normal' | 'Server Moderator' | 'Server Administrator' | 'Server Owner'
	}));

	const panelServer: PanelServer = {
		status: 'ok',
		message: '',
		name: serverName,
		joinKey: 'PRC-SERVER-KEY-PLACEHOLDER',
		currentPlayers: players.length,
		maxPlayers: 20,
		queue: 0,
		owners: [{ id: '0', name: server?.ownerId ? (getAccount(server.ownerId)?.username ?? 'Owner') : 'Owner', inGame: false, lead: true }],
		players,
		vehicles: mockVehicles.map((v) => ({ name: v.name, owner: v.owner, texture: v.texture })),
		fetchedAt: Date.now()
	};

	const logs: LogEntry[] = staffLogs.map((entry) => ({
		id: entry.id,
		kind: entry.kind,
		timestamp: entry.timestamp,
		actor: entry.actor,
		actorId: entry.actorId,
		subject: entry.subject,
		subjectId: entry.subjectId,
		detail: entry.detail
	}));

	const shifts: Shift[] = [
		{
			id: 'shift-1',
			userId: 'staff-1',
			name: server?.ownerId ? (getAccount(server.ownerId)?.username ?? 'Owner') : 'Owner',
			type: 'Default',
			startEpoch: now() - 3600,
			endEpoch: 0,
			onBreak: false,
			breaks: 0,
			breakEpoch: 0,
			moderations: localModerations.length
		}
	];

	const moderations: Moderation[] = localModerations.slice(0, 60).map((entry) => ({
		id: entry.id,
		snowflake: entry.snowflake,
		username: entry.username,
		userId: entry.userId,
		type: entry.type,
		reason: entry.reason,
		moderator: entry.moderator,
		moderatorId: entry.moderatorId,
		epoch: entry.epoch,
		untilEpoch: entry.untilEpoch
	}));

	const priorities: Priority[] = [];

	const requests: StaffRequest[] = [];

	return {
		server: panelServer,
		logs,
		logIssues: [],
		shifts,
		myShift: null,
		myHistory: [],
		moderations,
		priorities,
		requests
	};
}

const localShifts = new Map<string, { type: string; start: number }>();

export function startLocalShift(discordId: string, type: string): { shiftId: string } {
	const shiftId = `shift-${Date.now()}`;
	localShifts.set(discordId, { type, start: now() });
	return { shiftId };
}

export function endLocalShift(discordId: string): boolean {
	return localShifts.delete(discordId);
}

export function hasLocalShift(discordId: string): boolean {
	return localShifts.has(discordId);
}

export function getLocalShift(discordId: string): { id: string; type: string; startEpoch: number } | null {
	const shift = localShifts.get(discordId);
	if (!shift) return null;
	return { id: `shift-${discordId}`, type: shift.type, startEpoch: shift.start };
}
