import type { APIRoute } from 'astro';
import { isTodoPriority } from '../../lib/constants';
import { createTodo, listTodos } from '../../lib/db';
import { jsonError, parsePositiveId, readJsonBody } from '../../lib/http';

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
	const rawBusinessId = url.searchParams.get('businessId') ?? undefined;
	const businessId = rawBusinessId ? parsePositiveId(rawBusinessId) ?? undefined : undefined;
	const items = await listTodos(businessId);
	return Response.json(items);
};

export const POST: APIRoute = async ({ request }) => {
	const data = await readJsonBody(request);
	if (!data) return jsonError('Invalid JSON body');

	const title = typeof data.title === 'string' ? data.title.trim() : '';
	if (!title) return jsonError('Текст завдання обовʼязковий');

	const rawBizId = data.business_id;
	const businessId =
		rawBizId === null || rawBizId === undefined || rawBizId === ''
			? null
			: parsePositiveId(String(rawBizId));

	const item = await createTodo({
		business_id: businessId,
		title,
		due_date: typeof data.due_date === 'string' ? data.due_date : '',
		priority: isTodoPriority(data.priority) ? data.priority : 'normal',
	});

	return Response.json(item, { status: 201 });
};
