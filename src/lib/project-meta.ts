import {
	LAUNCH_CHECKLIST_ITEMS,
	UPSELL_MODULE_ITEMS,
	UPSELL_STATUSES,
	type LaunchChecklist,
	type LaunchChecklistKey,
	type UpsellModules,
	type UpsellModuleKey,
	type UpsellModuleStatus,
} from './constants';

export function parseLaunchChecklist(raw: string): LaunchChecklist {
	const result: LaunchChecklist = {
		access_domain: false,
		draft_metrics: false,
		tests: false,
		deploy: false,
		handover: false,
	};

	const trimmed = raw.trim();
	if (!trimmed.startsWith('{')) return result;

	try {
		const parsed: unknown = JSON.parse(trimmed);
		if (!parsed || typeof parsed !== 'object') return result;
		const obj = parsed as Record<string, unknown>;
		for (const item of LAUNCH_CHECKLIST_ITEMS) {
			if (typeof obj[item.key] === 'boolean') {
				result[item.key as LaunchChecklistKey] = obj[item.key] as boolean;
			}
		}
	} catch {
		return result;
	}

	return result;
}

export function parseUpsellModules(raw: string): UpsellModules {
	const result: UpsellModules = {
		site: 'none',
		crm: 'none',
		ads: 'none',
		ai_bot: 'none',
	};

	const trimmed = raw.trim();
	if (!trimmed.startsWith('{')) return result;

	try {
		const parsed: unknown = JSON.parse(trimmed);
		if (!parsed || typeof parsed !== 'object') return result;
		const obj = parsed as Record<string, unknown>;
		for (const item of UPSELL_MODULE_ITEMS) {
			const val = obj[item.key];
			if (typeof val === 'string' && (UPSELL_STATUSES as readonly string[]).includes(val)) {
				result[item.key as UpsellModuleKey] = val as UpsellModuleStatus;
			}
		}
	} catch {
		return result;
	}

	return result;
}
