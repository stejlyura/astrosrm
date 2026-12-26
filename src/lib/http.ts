export function parsePositiveId(raw: string | undefined): number | null {
	if (!raw) return null;
	const id = Number(raw);
	return Number.isInteger(id) && id > 0 ? id : null;
}

export async function readJsonBody(request: Request): Promise<Record<string, unknown> | null> {
	const body: unknown = await request.json().catch(() => null);
	if (!body || typeof body !== 'object' || Array.isArray(body)) {
		return null;
	}
	return body as Record<string, unknown>;
}

export function jsonError(message: string, status = 400): Response {
	return Response.json({ error: message }, { status });
}
