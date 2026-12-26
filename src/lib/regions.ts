export interface RegionOption {
	id: string;
	name: string;
	shortName: string;
}

export const UKRAINE_REGIONS: readonly RegionOption[] = [
	{ id: 'kyiv-city', name: 'м. Київ', shortName: 'Київ' },
	{ id: 'kyiv', name: 'Київська область', shortName: 'Київська' },
	{ id: 'vinnytsia', name: 'Вінницька область', shortName: 'Вінницька' },
	{ id: 'volyn', name: 'Волинська область', shortName: 'Волинська' },
	{ id: 'dnipropetrovsk', name: 'Дніпропетровська область', shortName: 'Дніпропетровська' },
	{ id: 'donetsk', name: 'Донецька область', shortName: 'Донецька' },
	{ id: 'zhytomyr', name: 'Житомирська область', shortName: 'Житомирська' },
	{ id: 'zakarpattia', name: 'Закарпатська область', shortName: 'Закарпатська' },
	{ id: 'zaporizhia', name: 'Запорізька область', shortName: 'Запорізька' },
	{ id: 'ivano-frankivsk', name: 'Івано-Франківська область', shortName: 'Івано-Франківська' },
	{ id: 'kirovohrad', name: 'Кіровоградська область', shortName: 'Кіровоградська' },
	{ id: 'luhansk', name: 'Луганська область', shortName: 'Луганська' },
	{ id: 'lviv', name: 'Львівська область', shortName: 'Львівська' },
	{ id: 'mykolaiv', name: 'Миколаївська область', shortName: 'Миколаївська' },
	{ id: 'odessa', name: 'Одеська область', shortName: 'Одеська' },
	{ id: 'poltava', name: 'Полтавська область', shortName: 'Полтавська' },
	{ id: 'rivne', name: 'Рівненська область', shortName: 'Рівненська' },
	{ id: 'sumy', name: 'Сумська область', shortName: 'Сумська' },
	{ id: 'ternopil', name: 'Тернопільська область', shortName: 'Тернопільська' },
	{ id: 'kharkiv', name: 'Харківська область', shortName: 'Харківська' },
	{ id: 'kherson', name: 'Херсонська область', shortName: 'Херсонська' },
	{ id: 'khmelnytskyi', name: 'Хмельницька область', shortName: 'Хмельницька' },
	{ id: 'cherkasy', name: 'Черкаська область', shortName: 'Черкаська' },
	{ id: 'chernivtsi', name: 'Чернівецька область', shortName: 'Чернівецька' },
	{ id: 'chernihiv', name: 'Чернігівська область', shortName: 'Чернігівська' },
	{ id: 'crimea', name: 'АР Крим', shortName: 'Крим' },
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
