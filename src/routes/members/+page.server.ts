import { redirect } from '@sveltejs/kit';
import { requireUser } from '$lib/server/session';
import { getAllUsers } from '$lib/server/account';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const user = await requireUser(locals, url);
	if (!user.isAdmin) redirect(303, '/welcome');

	return { members: getAllUsers() };
};
