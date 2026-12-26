import type { APIRoute } from 'astro';
import { isBusinessStatus, isCurrencyCode } from '../../lib/constants';
import { createBusiness, listBusinesses } from '../../lib/db';
import { jsonError, readJsonBody } from '../../lib/http';
import { isValidRegion } from '../../lib/regions';

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
	const q = url.searchParams.get('q') ?? '';
	const region = url.searchParams.get('region') ?? '';
	const status = url.searchParams.get('status') ?? '';
	const dueToday = url.searchParams.get('dueToday') === '1';

	const items = await listBusinesses({ q, region, status, dueToday });
	return Response.json(items);
};

export const POST: APIRoute = async ({ request }) => {
	const data = await readJsonBody(request);
	if (!data) return jsonError('Invalid JSON body');

	const name = typeof data.name === 'string' ? data.name.trim() : '';
	if (!name) return jsonError('Назва компанії обовʼязкова');

	const region = typeof data.region === 'string' && isValidRegion(data.region) ? data.region : '';
	const parsedAmount = typeof data.amount === 'number' ? data.amount : Number(data.amount ?? 0);

	const created = await createBusiness({
		name,
		region,
		city: typeof data.city === 'string' ? data.city : '',
		address: typeof data.address === 'string' ? data.address : '',
		category: typeof data.category === 'string' ? data.category : '',
		phone: typeof data.phone === 'string' ? data.phone : '',
		contact_person: typeof data.contact_person === 'string' ? data.contact_person : '',
		website: typeof data.website === 'string' ? data.website : '',
		status: isBusinessStatus(data.status) ? data.status : 'new_lead',
		next_step: typeof data.next_step === 'string' ? data.next_step : '',
		amount: Number.isFinite(parsedAmount) ? parsedAmount : 0,
		currency: isCurrencyCode(data.currency) ? data.currency : 'USD',
		next_call_at: typeof data.next_call_at === 'string' ? data.next_call_at : '',
		note: typeof data.note === 'string' ? data.note : '',
	});

	return Response.json(created, { status: 201 });
};
