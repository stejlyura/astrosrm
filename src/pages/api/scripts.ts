import type { APIRoute } from 'astro';
import { createCallScript, listCallScripts } from '../../lib/db';
import { jsonError, readJsonBody } from '../../lib/http';

export const prerender = false;

export const GET: APIRoute = async () => {
	const scripts = await listCallScripts();
	return Response.json(scripts);
};

export const POST: APIRoute = async ({ request }) => {
	const data = await readJsonBody(request);
	if (!data) return jsonError('Invalid JSON body');

	const title = typeof data.title === 'string' ? data.title.trim() : '';
	if (!title) return jsonError('Назва скрипту обовʼязкова');

	const created = await createCallScript({
		title,
		category: typeof data.category === 'string' ? data.category : '',
		content: typeof data.content === 'string' ? data.content : '',
	});

	return Response.json(created, { status: 201 });
};
