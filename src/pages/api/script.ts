import type { APIRoute } from 'astro';
import { getCallScript, saveCallScript } from '../../lib/db';
import { jsonError, readJsonBody } from '../../lib/http';

export const prerender = false;

export const GET: APIRoute = async () => {
	const script = await getCallScript();
	return Response.json(script);
};

export const PUT: APIRoute = async ({ request }) => {
	const data = await readJsonBody(request);
	if (!data) return jsonError('Invalid JSON body');

	const title = typeof data.title === 'string' ? data.title : 'Скрипт холодного дзвінка';
	const content = typeof data.content === 'string' ? data.content : '';

	const saved = await saveCallScript(title, content);
	return Response.json(saved);
};
