import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const cacheDir = '.cache';
const settingsFile = join(cacheDir, 'server-settings.json');

let store: Record<string, Record<string, unknown>> = {};

function restore() {
	try {
		store = JSON.parse(readFileSync(settingsFile, 'utf8'));
	} catch {
		return;
	}
}

function persist() {
	try {
		mkdirSync(cacheDir, { recursive: true });
		writeFileSync(settingsFile, JSON.stringify(store), { mode: 0o600 });
	} catch (cause) {
		console.warn('Server settings could not be written:', cause);
	}
}

restore();

export function getLocalSettings(guildId: string): Record<string, unknown> {
	return store[guildId] ?? {};
}

export function saveLocalSettings(
	guildId: string,
	patch: Record<string, unknown>
): void {
	store[guildId] = { ...store[guildId], ...patch };
	persist();
}
