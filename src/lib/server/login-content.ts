import { mkdirSync, readFileSync, writeFileSync, existsSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { isAdmin } from './account';
export { isAdmin };

export interface LoginMessage {
	id: string;
	text: string;
}

export interface LoginContent {
	messages: LoginMessage[];
	banner: string | null;
	bannerType: string | null;
}

const cacheDir = '.cache';
const contentFile = join(cacheDir, 'login-content.json');

let content: LoginContent = { messages: [], banner: null, bannerType: null };

function restore() {
	try {
		const data = JSON.parse(readFileSync(contentFile, 'utf8'));
		if (data && Array.isArray(data.messages)) content = data;
	} catch {
		return;
	}
}

function persist() {
	try {
		mkdirSync(cacheDir, { recursive: true });
		writeFileSync(contentFile, JSON.stringify(content), { mode: 0o600 });
	} catch (cause) {
		console.warn('Login content could not be written:', cause);
	}
}

restore();

export function getLoginContent(): LoginContent {
	return content;
}

export function addMessage(text: string): LoginContent {
	const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
	content = { ...content, messages: [...content.messages, { id, text }] };
	persist();
	return content;
}

export function deleteMessage(id: string): LoginContent {
	content = { ...content, messages: content.messages.filter((m) => m.id !== id) };
	persist();
	return content;
}

export function saveBanner(buffer: Buffer, type: string): LoginContent {
	const ext = type === 'image/png' ? 'png' : type === 'image/jpeg' ? 'jpg' : type === 'image/webp' ? 'webp' : 'png';
	const filename = `login-banner.${ext}`;

	if (content.banner) {
		const oldPath = join(cacheDir, content.banner);
		try {
			if (existsSync(oldPath)) unlinkSync(oldPath);
		} catch {
			// ignore
		}
	}

	try {
		mkdirSync(cacheDir, { recursive: true });
		writeFileSync(join(cacheDir, filename), buffer);
	} catch (cause) {
		console.warn('Banner could not be saved:', cause);
		return content;
	}

	content = { ...content, banner: filename, bannerType: type };
	persist();
	return content;
}

export function clearBanner(): LoginContent {
	if (content.banner) {
		try {
			const path = join(cacheDir, content.banner);
			if (existsSync(path)) unlinkSync(path);
		} catch {
			// ignore
		}
	}

	content = { ...content, banner: null, bannerType: null };
	persist();
	return content;
}

export function bannerPath(): string | null {
	if (!content.banner) return null;
	const path = join(cacheDir, content.banner);
	return existsSync(path) ? path : null;
}
