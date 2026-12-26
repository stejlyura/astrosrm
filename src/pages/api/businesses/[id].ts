import type { APIRoute } from 'astro';
import { isBusinessStatus } from '../../../lib/constants';
import { deleteBusiness, getBusinessById, updateBusiness, type BusinessUpdateInput } from '../../../lib/db';
import { jsonError, parsePositiveId, readJsonBody } from '../../../lib/http';
import { isValidRegion } from '../../../lib/regions';

export const prerender = false;

export const GET: APIRoute = async ({ params }) => {
	const id = parsePositiveId(params.id);
	if (!id) return jsonError('Некорректный ID');

	const item = await getBusinessById(id);
	if (!item) return jsonError('Бизнес не найден', 404);
	return Response.json(item);
};

export const PATCH: APIRoute = async ({ params, request }) => {
	const id = parsePositiveId(params.id);
	if (!id) return jsonError('Некорректный ID');

	const data = await readJsonBody(request);
	if (!data) return jsonError('Invalid JSON body');

	const input: BusinessUpdateInput = {};

	if (typeof data.name === 'string') {
		if (!data.name.trim()) return jsonError('Название не может быть пустым');
		input.name = data.name;
	}
	if (data.region !== undefined) {
		if (!isValidRegion(data.region)) return jsonError('Некорректная область');
		input.region = data.region;
	}
	if (typeof data.city === 'string') input.city = data.city;
	if (typeof data.address === 'string') input.address = data.address;
	if (typeof data.category === 'string') input.category = data.category;
	if (typeof data.phone === 'string') input.phone = data.phone;
	if (typeof data.contact_person === 'string') input.contact_person = data.contact_person;
	if (typeof data.website === 'string') input.website = data.website;
	if (typeof data.next_call_at === 'string') input.next_call_at = data.next_call_at;
	if (typeof data.note === 'string') input.note = data.note;

	if (data.status !== undefined) {
		if (!isBusinessStatus(data.status)) return jsonError('Некорректный статус');
		input.status = data.status;
	}
	if (data.amount !== undefined) {
		const parsed = typeof data.amount === 'number' ? data.amount : Number(data.amount);
		if (!Number.isFinite(parsed)) return jsonError('Некорректная сумма');
		input.amount = parsed;
	}
	if (data.calls_count !== undefined) {
		const parsed = typeof data.calls_count === 'number' ? data.calls_count : Number(data.calls_count);
		if (!Number.isFinite(parsed)) return jsonError('Некорректное число звонков');
		input.calls_count = parsed;
	}

	const updated = await updateBusiness(id, input);
	if (!updated) return jsonError('Бизнес не найден', 404);
	return Response.json(updated);
};

export const DELETE: APIRoute = async ({ params }) => {
	const id = parsePositiveId(params.id);
	if (!id) return jsonError('Некорректный ID');

	const deleted = await deleteBusiness(id);
	if (!deleted) return jsonError('Бизнес не найден', 404);
	return Response.json({ ok: true });
};
