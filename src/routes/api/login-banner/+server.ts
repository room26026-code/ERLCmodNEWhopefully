import { readFileSync } from 'node:fs';
import { error } from '@sveltejs/kit';
import { bannerPath, getLoginContent } from '$lib/server/login-content';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	const path = bannerPath();
	if (!path) return error(404, 'No banner set');

	const content = getLoginContent();
	const buffer = readFileSync(path);

	return new Response(buffer, {
		headers: {
			'Content-Type': content.bannerType ?? 'image/png',
			'Cache-Control': 'no-store'
		}
	});
};
