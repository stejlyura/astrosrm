import type { APIRoute } from 'astro';
import { isTodoPriority } from '../../../lib/constants';
import { deleteTodo, updateTodo } from '../../../lib/db';
import { jsonError, parsePositiveId, readJsonBody } from '../../../lib/http';

export const prerender = false;

export const PATCH: APIRoute = async ({ params, request }) => {
	const id = parsePositiveId(params.id);
	if (!id) return jsonError('Некоректний ID');

	const data = await readJsonBody(request);
	if (!data) return jsonError('Invalid JSON body');

	const updated = await updateTodo(id, {
		done: typeof data.done === 'boolean' ? data.done : undefined,
		title: typeof data.title === 'string' ? data.title : undefined,
		due_date: typeof data.due_date === 'string' ? data.due_date : undefined,
		priority: isTodoPriority(data.priority) ? data.priority : undefined,
	});

	if (!updated) return jsonError('Завдання не знайдено', 404);
	return Response.json(updated);
};

export const DELETE: APIRoute = async ({ params }) => {
	const id = parsePositiveId(params.id);
	if (!id) return jsonError('Некоректний ID');

	const deleted = await deleteTodo(id);
	if (!deleted) return jsonError('Завдання не знайдено', 404);
	return Response.json({ ok: true });
};
