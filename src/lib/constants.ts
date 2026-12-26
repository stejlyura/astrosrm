export const BUSINESS_STATUSES = [
	'new_lead',
	'discovery',
	'invoice_50',
	'in_progress',
	'staging_edits',
	'payment_50',
	'active_mrr',
	'paused',
	'lost',
] as const;

export type BusinessStatus = (typeof BUSINESS_STATUSES)[number];

export const BUSINESS_STATUS_LABELS: Record<BusinessStatus, string> = {
	new_lead: 'Новий лід',
	discovery: 'Розбір 20 хв',
	invoice_50: 'Рахунок / 50% старт',
	in_progress: 'У роботі',
	staging_edits: 'Тестовий домен (правки)',
	payment_50: 'Оплата 50%',
	active_mrr: 'Запущено / На веденні (MRR)',
	paused: 'Пауза',
	lost: 'Відмова',
};

export const BUSINESS_STATUS_BADGES: Record<BusinessStatus, string> = {
	new_lead: 'bg-sky-50 text-sky-700 border-sky-200',
	discovery: 'bg-indigo-50 text-indigo-700 border-indigo-200',
	invoice_50: 'bg-amber-50 text-amber-700 border-amber-200',
	in_progress: 'bg-blue-50 text-blue-700 border-blue-200',
	staging_edits: 'bg-violet-50 text-violet-700 border-violet-200',
	payment_50: 'bg-teal-50 text-teal-700 border-teal-200',
	active_mrr: 'bg-emerald-50 text-emerald-700 border-emerald-200',
	paused: 'bg-zinc-100 text-zinc-600 border-zinc-200',
	lost: 'bg-rose-50 text-rose-700 border-rose-200',
};

export const LEGACY_STATUS_MAP: Record<string, BusinessStatus> = {
	new: 'new_lead',
	no_answer: 'new_lead',
	callback: 'discovery',
	interested: 'discovery',
	proposal: 'invoice_50',
	won: 'active_mrr',
	lost: 'lost',
};

export const CURRENCIES = ['USD', 'UAH'] as const;
export type CurrencyCode = (typeof CURRENCIES)[number];

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
	USD: '$',
	UAH: '₴',
};

export const PAYMENT_STATUSES = ['waiting', 'paid'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
	waiting: 'Очікує',
	paid: 'Оплачено',
};

export const MRR_STATUSES = ['none', 'active', 'paused'] as const;
export type MrrStatus = (typeof MRR_STATUSES)[number];

export const MRR_STATUS_LABELS: Record<MrrStatus, string> = {
	none: 'Немає',
	active: 'Активний',
	paused: 'Пауза',
};

export const EDIT_ROUNDS = ['round_1', 'round_2', 'closed'] as const;
export type EditRound = (typeof EDIT_ROUNDS)[number];

export const EDIT_ROUND_LABELS: Record<EditRound, string> = {
	round_1: '1-ше коло',
	round_2: '2-ге коло',
	closed: 'Закрито',
};

export const LAUNCH_CHECKLIST_ITEMS = [
	{ key: 'access_domain', label: 'Доступи / Домен' },
	{ key: 'draft_metrics', label: 'Чернетка + метрики' },
	{ key: 'tests', label: 'Тести' },
	{ key: 'deploy', label: 'Деплой (CF / Vercel)' },
	{ key: 'handover', label: 'Передача прав' },
] as const;

export type LaunchChecklistKey = (typeof LAUNCH_CHECKLIST_ITEMS)[number]['key'];
export type LaunchChecklist = Record<LaunchChecklistKey, boolean>;

export const UPSELL_MODULE_ITEMS = [
	{ key: 'site', label: 'Сайт' },
	{ key: 'crm', label: 'CRM + ERP' },
	{ key: 'ads', label: 'Реклама' },
	{ key: 'ai_bot', label: 'AI-бот' },
] as const;

export type UpsellModuleKey = (typeof UPSELL_MODULE_ITEMS)[number]['key'];
export const UPSELL_STATUSES = ['none', 'in_progress', 'bought'] as const;
export type UpsellModuleStatus = (typeof UPSELL_STATUSES)[number];
export type UpsellModules = Record<UpsellModuleKey, UpsellModuleStatus>;

export const UPSELL_STATUS_LABELS: Record<UpsellModuleStatus, string> = {
	none: 'Не куплено',
	in_progress: 'У роботі',
	bought: 'Куплено',
};

export const TODO_PRIORITIES = ['low', 'normal', 'high'] as const;
export type TodoPriority = (typeof TODO_PRIORITIES)[number];

export const TODO_PRIORITY_LABELS: Record<TodoPriority, string> = {
	low: 'Низький',
	normal: 'Звичайний',
	high: 'Важливо',
};

export const CALL_OUTCOMES = [
	'new_lead',
	'discovery',
	'invoice_50',
	'in_progress',
	'staging_edits',
	'payment_50',
	'active_mrr',
	'paused',
	'lost',
	'note',
] as const;

export type CallOutcome = (typeof CALL_OUTCOMES)[number];

export const CALL_OUTCOME_LABELS: Record<CallOutcome, string> = {
	new_lead: 'Новий лід',
	discovery: 'Розбір 20 хв',
	invoice_50: 'Рахунок 50%',
	in_progress: 'У роботі',
	staging_edits: 'Тест / правки',
	payment_50: 'Оплата 50%',
	active_mrr: 'Запущено (MRR)',
	paused: 'Пауза',
	lost: 'Відмова',
	note: 'Нотатка',
};

export function isBusinessStatus(value: unknown): value is BusinessStatus {
	return typeof value === 'string' && (BUSINESS_STATUSES as readonly string[]).includes(value);
}

export function normalizeBusinessStatus(value: unknown): BusinessStatus {
	if (isBusinessStatus(value)) return value;
	if (typeof value === 'string' && value in LEGACY_STATUS_MAP) {
		return LEGACY_STATUS_MAP[value];
	}
	return 'new_lead';
}

export function isCurrencyCode(value: unknown): value is CurrencyCode {
	return typeof value === 'string' && (CURRENCIES as readonly string[]).includes(value);
}

export function isPaymentStatus(value: unknown): value is PaymentStatus {
	return typeof value === 'string' && (PAYMENT_STATUSES as readonly string[]).includes(value);
}

export function isMrrStatus(value: unknown): value is MrrStatus {
	return typeof value === 'string' && (MRR_STATUSES as readonly string[]).includes(value);
}

export function isEditRound(value: unknown): value is EditRound {
	return typeof value === 'string' && (EDIT_ROUNDS as readonly string[]).includes(value);
}

export function isTodoPriority(value: unknown): value is TodoPriority {
	return typeof value === 'string' && (TODO_PRIORITIES as readonly string[]).includes(value);
}

export function isCallOutcome(value: unknown): value is CallOutcome {
	return typeof value === 'string' && (CALL_OUTCOMES as readonly string[]).includes(value);
}
