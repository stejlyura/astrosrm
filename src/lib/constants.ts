export const BUSINESS_STATUSES = [
	'new',
	'no_answer',
	'callback',
	'interested',
	'proposal',
	'won',
	'lost',
] as const;

export type BusinessStatus = (typeof BUSINESS_STATUSES)[number];

export const BUSINESS_STATUS_LABELS: Record<BusinessStatus, string> = {
	new: 'Новый',
	no_answer: 'Не дозвонился',
	callback: 'Перезвонить',
	interested: 'Интерес',
	proposal: 'КП отправлено',
	won: 'Клиент',
	lost: 'Отказ',
};

export const BUSINESS_STATUS_BADGES: Record<BusinessStatus, string> = {
	new: 'bg-sky-50 text-sky-700 border-sky-200',
	no_answer: 'bg-zinc-100 text-zinc-600 border-zinc-200',
	callback: 'bg-amber-50 text-amber-700 border-amber-200',
	interested: 'bg-indigo-50 text-indigo-700 border-indigo-200',
	proposal: 'bg-violet-50 text-violet-700 border-violet-200',
	won: 'bg-emerald-50 text-emerald-700 border-emerald-200',
	lost: 'bg-rose-50 text-rose-700 border-rose-200',
};

export const TODO_PRIORITIES = ['low', 'normal', 'high'] as const;

export type TodoPriority = (typeof TODO_PRIORITIES)[number];

export const TODO_PRIORITY_LABELS: Record<TodoPriority, string> = {
	low: 'Низкий',
	normal: 'Обычный',
	high: 'Важно',
};

export const CALL_OUTCOMES = [
	'no_answer',
	'callback',
	'interested',
	'proposal',
	'won',
	'lost',
	'note',
] as const;

export type CallOutcome = (typeof CALL_OUTCOMES)[number];

export const CALL_OUTCOME_LABELS: Record<CallOutcome, string> = {
	no_answer: 'Не дозвонился',
	callback: 'Перезвонить',
	interested: 'Есть интерес',
	proposal: 'Отправлено КП',
	won: 'Стал клиентом',
	lost: 'Отказ',
	note: 'Заметка',
};

export function isBusinessStatus(value: unknown): value is BusinessStatus {
	return typeof value === 'string' && (BUSINESS_STATUSES as readonly string[]).includes(value);
}

export function isTodoPriority(value: unknown): value is TodoPriority {
	return typeof value === 'string' && (TODO_PRIORITIES as readonly string[]).includes(value);
}

export function isCallOutcome(value: unknown): value is CallOutcome {
	return typeof value === 'string' && (CALL_OUTCOMES as readonly string[]).includes(value);
}
