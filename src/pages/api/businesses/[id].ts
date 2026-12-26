import type { APIRoute } from 'astro';
import {
	isBusinessStatus,
	isCurrencyCode,
	isEditRound,
	isMrrStatus,
	isPaymentStatus,
} from '../../../lib/constants';
import { deleteBusiness, getBusinessById, updateBusiness, type BusinessUpdateInput } from '../../../lib/db';
import { jsonError, parsePositiveId, readJsonBody } from '../../../lib/http';
import { isValidRegion } from '../../../lib/regions';

export const prerender = false;

const STRING_KEYS: readonly (keyof BusinessUpdateInput)[] = [
	'city',
	'address',
	'category',
	'phone',
	'contact_person',
	'website',
	'status_reason',
	'next_step',
	'prepay_date',
	'final_date',
	'mrr_next_date',
	'expenses_note',
	'launch_checklist',
	'infra_repo_url',
	'infra_prod_url',
	'infra_staging_url',
	'infra_hosting',
	'domain_renew_at',
	'infra_notes',
	'upsell_modules',
	'next_call_at',
	'note',
];

const NUMBER_KEYS: readonly (keyof BusinessUpdateInput)[] = [
	'amount',
	'prepay_amount',
	'final_amount',
	'mrr_amount',
	'expenses_amount',
	'calls_count',
];

export const GET: APIRoute = async ({ params }) => {
	const id = parsePositiveId(params.id);
	if (!id) return jsonError('Некоректний ID');

	const item = await getBusinessById(id);
	if (!item) return jsonError('Бізнес не знайдено', 404);
	return Response.json(item);
};

export const PATCH: APIRoute = async ({ params, request }) => {
	const id = parsePositiveId(params.id);
	if (!id) return jsonError('Некоректний ID');

	const data = await readJsonBody(request);
	if (!data) return jsonError('Invalid JSON body');

	const input: BusinessUpdateInput = {};

	if (typeof data.name === 'string') {
		if (!data.name.trim()) return jsonError('Назва не може бути порожньою');
		input.name = data.name;
	}
	if (data.region !== undefined) {
		if (!isValidRegion(data.region)) return jsonError('Некоректна область');
		input.region = data.region;
	}
	if (data.status !== undefined) {
		if (!isBusinessStatus(data.status)) return jsonError('Некоректний статус');
		input.status = data.status;
	}
	if (data.currency !== undefined) {
		if (!isCurrencyCode(data.currency)) return jsonError('Некоректна валюта');
		input.currency = data.currency;
	}
	if (data.prepay_status !== undefined) {
		if (!isPaymentStatus(data.prepay_status)) return jsonError('Некоректний статус передоплати');
		input.prepay_status = data.prepay_status;
	}
	if (data.final_status !== undefined) {
		if (!isPaymentStatus(data.final_status)) return jsonError('Некоректний статус фіналу');
		input.final_status = data.final_status;
	}
	if (data.mrr_status !== undefined) {
		if (!isMrrStatus(data.mrr_status)) return jsonError('Некоректний статус MRR');
		input.mrr_status = data.mrr_status;
	}
	if (data.edit_round !== undefined) {
		if (!isEditRound(data.edit_round)) return jsonError('Некоректне коло правок');
		input.edit_round = data.edit_round;
	}

	for (const key of STRING_KEYS) {
		const value = data[key];
		if (typeof value === 'string') {
			(input as Record<string, unknown>)[key] = value;
		}
	}

	for (const key of NUMBER_KEYS) {
		const raw = data[key];
		if (raw === undefined) continue;
		const parsed = typeof raw === 'number' ? raw : Number(raw);
		if (!Number.isFinite(parsed)) return jsonError(`Некоректне число для ${key}`);
		(input as Record<string, unknown>)[key] = parsed;
	}

	const updated = await updateBusiness(id, input);
	if (!updated) return jsonError('Бізнес не знайдено', 404);
	return Response.json(updated);
};

export const DELETE: APIRoute = async ({ params }) => {
	const id = parsePositiveId(params.id);
	if (!id) return jsonError('Некоректний ID');

	const deleted = await deleteBusiness(id);
	if (!deleted) return jsonError('Бізнес не знайдено', 404);
	return Response.json({ ok: true });
};
