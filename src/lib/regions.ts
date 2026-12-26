export interface RegionOption {
	id: string;
	name: string;
	shortName: string;
}

export const UKRAINE_REGIONS: readonly RegionOption[] = [
	{ id: 'kyiv-city', name: 'г. Киев', shortName: 'Киев' },
	{ id: 'kyiv', name: 'Киевская область', shortName: 'Киевская' },
	{ id: 'vinnytsia', name: 'Винницкая область', shortName: 'Винницкая' },
	{ id: 'volyn', name: 'Волынская область', shortName: 'Волынская' },
	{ id: 'dnipropetrovsk', name: 'Днепропетровская область', shortName: 'Днепропетровская' },
	{ id: 'donetsk', name: 'Донецкая область', shortName: 'Донецкая' },
	{ id: 'zhytomyr', name: 'Житомирская область', shortName: 'Житомирская' },
	{ id: 'zakarpattia', name: 'Закарпатская область', shortName: 'Закарпатская' },
	{ id: 'zaporizhia', name: 'Запорожская область', shortName: 'Запорожская' },
	{ id: 'ivano-frankivsk', name: 'Ивано-Франковская область', shortName: 'Ивано-Франковская' },
	{ id: 'kirovohrad', name: 'Кировоградская область', shortName: 'Кировоградская' },
	{ id: 'luhansk', name: 'Луганская область', shortName: 'Луганская' },
	{ id: 'lviv', name: 'Львовская область', shortName: 'Львовская' },
	{ id: 'mykolaiv', name: 'Николаевская область', shortName: 'Николаевская' },
	{ id: 'odessa', name: 'Одесская область', shortName: 'Одесская' },
	{ id: 'poltava', name: 'Полтавская область', shortName: 'Полтавская' },
	{ id: 'rivne', name: 'Ровенская область', shortName: 'Ровенская' },
	{ id: 'sumy', name: 'Сумская область', shortName: 'Сумская' },
	{ id: 'ternopil', name: 'Тернопольская область', shortName: 'Тернопольская' },
	{ id: 'kharkiv', name: 'Харьковская область', shortName: 'Харьковская' },
	{ id: 'kherson', name: 'Херсонская область', shortName: 'Херсонская' },
	{ id: 'khmelnytskyi', name: 'Хмельницкая область', shortName: 'Хмельницкая' },
	{ id: 'cherkasy', name: 'Черкасская область', shortName: 'Черкасская' },
	{ id: 'chernivtsi', name: 'Черновицкая область', shortName: 'Черновицкая' },
	{ id: 'chernihiv', name: 'Черниговская область', shortName: 'Черниговская' },
	{ id: 'crimea', name: 'АР Крым', shortName: 'Крым' },
] as const;

const REGION_BY_ID = new Map<string, RegionOption>(
	UKRAINE_REGIONS.map((region) => [region.id, region]),
);

export function isValidRegion(value: unknown): value is string {
	return typeof value === 'string' && (value === '' || REGION_BY_ID.has(value));
}

export function getRegionName(regionId: string): string {
	return REGION_BY_ID.get(regionId)?.name ?? (regionId || '—');
}

export function getRegionShortName(regionId: string): string {
	return REGION_BY_ID.get(regionId)?.shortName ?? (regionId || '—');
}
