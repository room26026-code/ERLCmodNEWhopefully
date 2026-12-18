import { fail, redirect } from '@sveltejs/kit';
import { requireUser } from '$lib/server/session';
import { getServersForMember, findServerByCode, joinServer } from '$lib/server/servers';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const user = await requireUser(locals, url);
	return {
		isAdmin: user.isAdmin,
		myServers: getServersForMember(user.id)
	};
};

export const actions: Actions = {
	join: async ({ locals, request, url }) => {
		const user = await requireUser(locals, url);
		const data = await request.formData();
		const code = data.get('joinCode')?.toString() ?? '';

		const result = joinServer(code, user.id);
		if ('error' in result) return fail(400, { message: result.error });

		return { message: `Joined "${result.name}"!` };
	}
};
