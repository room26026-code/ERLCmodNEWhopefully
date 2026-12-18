import { fail, redirect } from '@sveltejs/kit';
import { requireUser } from '$lib/server/session';
import { createServer, getServersByOwner, getServersForMember } from '$lib/server/servers';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const user = await requireUser(locals, url);
	return { myServers: getServersForMember(user.id) };
};

export const actions: Actions = {
	default: async ({ locals, request, url }) => {
		const user = await requireUser(locals, url);
		const data = await request.formData();
		const name = data.get('name')?.toString() ?? '';
		const customCode = data.get('joinCode')?.toString() ?? '';

		if (!name.trim()) return fail(400, { message: 'Server name is required.' });

		const server = createServer(name, user.id, customCode);
		return { joinCode: server.joinCode, serverName: server.name };
	}
};
