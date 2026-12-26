export interface BusinessLink {
	label: string;
	url: string;
}

export function normalizeLinkUrl(rawUrl: string): string {
	const trimmed = rawUrl.trim();
	if (!trimmed) return '';
	if (/^https?:\/\//i.test(trimmed)) return trimmed;
	return `https://${trimmed}`;
}

export function parseBusinessLinks(raw: string): BusinessLink[] {
	const trimmed = raw.trim();
	if (!trimmed) return [];

	if (trimmed.startsWith('[')) {
		try {
			const parsed: unknown = JSON.parse(trimmed);
			if (Array.isArray(parsed)) {
				return parsed
					.filter(
						(item): item is { label?: unknown; url?: unknown } =>
							Boolean(item) && typeof item === 'object',
					)
					.map((item) => ({
						label: typeof item.label === 'string' && item.label.trim() ? item.label.trim() : 'Посилання',
						url: typeof item.url === 'string' ? item.url.trim() : '',
					}))
					.filter((item) => item.url.length > 0);
			}
		} catch {
			// Fallback to plain URL below
		}
	}

	return [{ label: 'Сайт', url: trimmed }];
}
