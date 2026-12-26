import type { APIRoute } from 'astro';
import { deleteCallScript, updateCallScript } from '../../../lib/db';
import { jsonError, parsePositiveId, readJsonBody } from '../../../lib/http';

export const prerender = false;

export const PATCH: APIRoute = async ({ params, request }) => {
	const id = parsePositiveId(params.id);
	if (!id) return jsonError('Некоректний ID');

	const data = await readJsonBody(request);
	if (!data) return jsonError('Invalid JSON body');

	if (typeof data.title === 'string' && !data.title.trim()) {
		return jsonError('Назва скрипту не може бути порожньою');
	}

	const updated = await updateCallScript(id, {
		title: typeof data.title === 'string' ? data.title : undefined,
		category: typeof data.category === 'string' ? data.category : undefined,
		content: typeof data.content === 'string' ? data.content : undefined,
	});

	if (!updated) return jsonError('Скрипт не знайдено', 404);
	return Response.json(updated);
};

export const DELETE: APIRoute = async ({ params }) => {
	const id = parsePositiveId(params.id);
	if (!id) return jsonError('Некоректний ID');

	const deleted = await deleteCallScript(id);
	if (!deleted) return jsonError('Скрипт не знайдено', 404);
	return Response.json({ ok: true });
};
