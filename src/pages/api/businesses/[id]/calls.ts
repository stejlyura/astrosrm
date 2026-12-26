import type { APIRoute } from 'astro';
import { isCallOutcome } from '../../../../lib/constants';
import { logCall } from '../../../../lib/db';
import { jsonError, parsePositiveId, readJsonBody } from '../../../../lib/http';

export const prerender = false;

export const POST: APIRoute = async ({ params, request }) => {
	const id = parsePositiveId(params.id);
	if (!id) return jsonError('Некоректний ID');

	const data = await readJsonBody(request);
	if (!data) return jsonError('Invalid JSON body');

	if (!isCallOutcome(data.outcome)) {
		return jsonError('Некоректний результат дзвінка');
	}

	const result = await logCall({
		business_id: id,
		outcome: data.outcome,
		summary: typeof data.summary === 'string' ? data.summary : '',
		next_call_at: typeof data.next_call_at === 'string' ? data.next_call_at : undefined,
	});

	if (!result.business) return jsonError('Бізнес не знайдено', 404);
	return Response.json(result, { status: 201 });
};
