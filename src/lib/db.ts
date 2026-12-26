import { env } from 'cloudflare:workers';
import {
	isBusinessStatus,
	isCallOutcome,
	isTodoPriority,
	type BusinessStatus,
	type CallOutcome,
	type TodoPriority,
} from './constants';
import { isValidRegion } from './regions';

export interface Business {
	id: number;
	name: string;
	region: string;
	city: string;
	address: string;
	category: string;
	phone: string;
	contact_person: string;
	website: string;
	status: BusinessStatus;
	amount: number;
	calls_count: number;
	next_call_at: string;
	note: string;
	created_at: string;
	updated_at: string;
}

export interface BusinessOption {
	id: number;
	name: string;
	city: string;
	region: string;
}

export interface TodoItem {
	id: number;
	business_id: number | null;
	business_name: string | null;
	business_city: string | null;
	title: string;
	due_date: string;
	priority: TodoPriority;
	done: number;
	created_at: string;
}

export interface CallLog {
	id: number;
	business_id: number;
	outcome: CallOutcome;
	summary: string;
	created_at: string;
}

export interface CallScript {
	id: number;
	title: string;
	category: string;
	content: string;
	updated_at: string;
}

export interface RegionStat {
	region: string;
	total: number;
	won: number;
	active: number;
	amount: number;
}

export interface DashboardSummary {
	totalBusinesses: number;
	dueTodayCount: number;
	activePipelineCount: number;
	wonCount: number;
	pipelineAmount: number;
	wonAmount: number;
	regionStats: RegionStat[];
	callQueue: Business[];
}

export interface BusinessFilters {
	q?: string;
	region?: string;
	status?: string;
	dueToday?: boolean;
}

export interface BusinessCreateInput {
	name: string;
	region?: string;
	city?: string;
	address?: string;
	category?: string;
	phone?: string;
	contact_person?: string;
	website?: string;
	status?: BusinessStatus;
	amount?: number;
	next_call_at?: string;
	note?: string;
}

export interface BusinessUpdateInput {
	name?: string;
	region?: string;
	city?: string;
	address?: string;
	category?: string;
	phone?: string;
	contact_person?: string;
	website?: string;
	status?: BusinessStatus;
	amount?: number;
	calls_count?: number;
	next_call_at?: string;
	note?: string;
}

const DEFAULT_SCRIPT_CONTENT = `1. ПРИВІТАННЯ (5–10 сек)
Добрий день, [Ім'я]! Мене звати [Моє ім'я]. Телефоную вам щодо [назва компанії / міста], чи зручно зараз поговорити кілька хвилин?

2. ПРИЧИНА ДЗВІНКА / ОФЕР
Переглянув ваш бізнес у [місто] — допомагаємо компаніям у сфері [ніша] отримувати більше заявок / систематизувати роботу з клієнтами.

3. КВАЛІФІКАЦІЯ
— Як зараз приходять нові клієнти?
— Хто відповідає за рекламу / сайт / обробку заявок?
— Що зараз актуальніше: більше звернень чи порядок у поточній базі?

4. ПРОПОЗИЦІЯ НАСТУПНОГО КРОКУ
Давайте зроблю короткий розбір / комерційну пропозицію під ваш бізнес і надішлю в Telegram або Viber. На який номер краще скинути?

5. РОБОТА ІЗ ЗАПЕРЕЧЕННЯМИ
— «Дорого / немає бюджету»: Розумію, тому можемо почати з тестового міні-запуску зі зрозумілим результатом.
— «Нам не потрібно»: Добре, а якщо просто надішлю 2–3 приклади у вашій ніші без жодних зобов'язань?
— «Надішліть на пошту»: Звісно, а щоб лист не загубився, продублюю в месенджер і передзвоню [день].`;

let schemaReady = false;

function getDb(): D1Database {
	return env.DB;
}

export async function ensureSchema(): Promise<D1Database> {
	const db = getDb();
	if (schemaReady) return db;

	await db.batch([
		db.prepare(
			`CREATE TABLE IF NOT EXISTS businesses (
				id INTEGER PRIMARY KEY AUTOINCREMENT,
				name TEXT NOT NULL,
				region TEXT NOT NULL DEFAULT '',
				city TEXT NOT NULL DEFAULT '',
				address TEXT NOT NULL DEFAULT '',
				category TEXT NOT NULL DEFAULT '',
				phone TEXT NOT NULL DEFAULT '',
				contact_person TEXT NOT NULL DEFAULT '',
				website TEXT NOT NULL DEFAULT '',
				status TEXT NOT NULL DEFAULT 'new',
				amount INTEGER NOT NULL DEFAULT 0,
				calls_count INTEGER NOT NULL DEFAULT 0,
				next_call_at TEXT NOT NULL DEFAULT '',
				note TEXT NOT NULL DEFAULT '',
				created_at TEXT NOT NULL DEFAULT (datetime('now')),
				updated_at TEXT NOT NULL DEFAULT (datetime('now'))
			)`,
		),
		db.prepare('CREATE INDEX IF NOT EXISTS idx_businesses_region ON businesses(region)'),
		db.prepare('CREATE INDEX IF NOT EXISTS idx_businesses_status ON businesses(status)'),
		db.prepare('CREATE INDEX IF NOT EXISTS idx_businesses_next_call ON businesses(next_call_at)'),
		db.prepare('CREATE INDEX IF NOT EXISTS idx_businesses_updated ON businesses(updated_at DESC)'),
		db.prepare(
			`CREATE TABLE IF NOT EXISTS todos (
				id INTEGER PRIMARY KEY AUTOINCREMENT,
				business_id INTEGER REFERENCES businesses(id) ON DELETE CASCADE,
				title TEXT NOT NULL,
				due_date TEXT NOT NULL DEFAULT '',
				priority TEXT NOT NULL DEFAULT 'normal',
				done INTEGER NOT NULL DEFAULT 0,
				created_at TEXT NOT NULL DEFAULT (datetime('now'))
			)`,
		),
		db.prepare('CREATE INDEX IF NOT EXISTS idx_todos_done_due ON todos(done, due_date)'),
		db.prepare('CREATE INDEX IF NOT EXISTS idx_todos_business ON todos(business_id)'),
		db.prepare(
			`CREATE TABLE IF NOT EXISTS call_logs (
				id INTEGER PRIMARY KEY AUTOINCREMENT,
				business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
				outcome TEXT NOT NULL,
				summary TEXT NOT NULL DEFAULT '',
				created_at TEXT NOT NULL DEFAULT (datetime('now'))
			)`,
		),
		db.prepare('CREATE INDEX IF NOT EXISTS idx_call_logs_business ON call_logs(business_id, created_at DESC)'),
		db.prepare(
			`CREATE TABLE IF NOT EXISTS call_scripts (
				id INTEGER PRIMARY KEY AUTOINCREMENT,
				title TEXT NOT NULL,
				category TEXT NOT NULL DEFAULT '',
				content TEXT NOT NULL DEFAULT '',
				updated_at TEXT NOT NULL DEFAULT (datetime('now'))
			)`,
		),
	]);

	// Upgrade legacy single-row call_scripts table if it exists locally
	const schemaRow = await db
		.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'call_scripts'")
		.first<{ sql: string | null }>();
	if (schemaRow?.sql?.includes('CHECK')) {
		await db.batch([
			db.prepare(
				`CREATE TABLE call_scripts_new (
					id INTEGER PRIMARY KEY AUTOINCREMENT,
					title TEXT NOT NULL,
					category TEXT NOT NULL DEFAULT '',
					content TEXT NOT NULL DEFAULT '',
					updated_at TEXT NOT NULL DEFAULT (datetime('now'))
				)`,
			),
			db.prepare(
				`INSERT INTO call_scripts_new (title, category, content, updated_at)
				 SELECT title, '', content, updated_at FROM call_scripts`,
			),
			db.prepare('DROP TABLE call_scripts'),
			db.prepare('ALTER TABLE call_scripts_new RENAME TO call_scripts'),
		]);
	}

	const countRow = await db
		.prepare('SELECT COUNT(*) AS cnt FROM call_scripts')
		.first<{ cnt: number }>();
	if ((countRow?.cnt ?? 0) === 0) {
		await db
			.prepare(
				`INSERT INTO call_scripts (title, category, content)
				 VALUES ('Базовий скрипт холодного дзвінка', 'Універсальний', ?)`,
			)
			.bind(DEFAULT_SCRIPT_CONTENT)
			.run();
	}

	schemaReady = true;
	return db;
}

export function getTodayIsoDate(): string {
	return new Date().toISOString().slice(0, 10);
}

export async function listBusinesses(filters: BusinessFilters = {}): Promise<Business[]> {
	const db = await ensureSchema();
	const conditions: string[] = [];
	const params: (string | number)[] = [];

	const query = (filters.q ?? '').trim();
	if (query.length > 0) {
		const pattern = `%${query}%`;
		conditions.push(
			'(name LIKE ? OR city LIKE ? OR address LIKE ? OR category LIKE ? OR phone LIKE ? OR contact_person LIKE ? OR note LIKE ?)',
		);
		params.push(pattern, pattern, pattern, pattern, pattern, pattern, pattern);
	}

	if (filters.region && isValidRegion(filters.region)) {
		conditions.push('region = ?');
		params.push(filters.region);
	}

	if (filters.status && isBusinessStatus(filters.status)) {
		conditions.push('status = ?');
		params.push(filters.status);
	}

	if (filters.dueToday) {
		const today = getTodayIsoDate();
		conditions.push("((next_call_at != '' AND next_call_at <= ?) OR status = 'callback')");
		params.push(today);
	}

	const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
	const sql = `SELECT id, name, region, city, address, category, phone, contact_person, website,
		status, amount, calls_count, next_call_at, note, created_at, updated_at
		FROM businesses ${whereClause}
		ORDER BY updated_at DESC, id DESC LIMIT 300`;

	const res = await db.prepare(sql).bind(...params).all<Business>();
	return res.results;
}

export async function listBusinessOptions(): Promise<BusinessOption[]> {
	const db = await ensureSchema();
	const res = await db
		.prepare('SELECT id, name, city, region FROM businesses ORDER BY name COLLATE NOCASE ASC LIMIT 500')
		.all<BusinessOption>();
	return res.results;
}

export async function getBusinessById(id: number): Promise<Business | null> {
	const db = await ensureSchema();
	const row = await db
		.prepare(
			`SELECT id, name, region, city, address, category, phone, contact_person, website,
			status, amount, calls_count, next_call_at, note, created_at, updated_at
			FROM businesses WHERE id = ?`,
		)
		.bind(id)
		.first<Business>();
	return row ?? null;
}

export async function createBusiness(input: BusinessCreateInput): Promise<Business> {
	const db = await ensureSchema();
	const name = input.name.trim();
	if (!name) throw new Error('Назва компанії обовʼязкова');

	const region = isValidRegion(input.region) ? input.region : '';
	const status: BusinessStatus = isBusinessStatus(input.status) ? input.status : 'new';
	const amount = Number.isFinite(input.amount) ? Math.max(0, Math.round(input.amount ?? 0)) : 0;

	const row = await db
		.prepare(
			`INSERT INTO businesses (
				name, region, city, address, category, phone, contact_person, website,
				status, amount, next_call_at, note, created_at, updated_at
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
			RETURNING id, name, region, city, address, category, phone, contact_person, website,
				status, amount, calls_count, next_call_at, note, created_at, updated_at`,
		)
		.bind(
			name,
			region,
			(input.city ?? '').trim(),
			(input.address ?? '').trim(),
			(input.category ?? '').trim(),
			(input.phone ?? '').trim(),
			(input.contact_person ?? '').trim(),
			(input.website ?? '').trim(),
			status,
			amount,
			(input.next_call_at ?? '').trim(),
			(input.note ?? '').trim(),
		)
		.first<Business>();

	if (!row) throw new Error('Не вдалося створити бізнес');
	return row;
}

const STRING_FIELDS = new Set([
	'name',
	'region',
	'city',
	'address',
	'category',
	'phone',
	'contact_person',
	'website',
	'next_call_at',
	'note',
]);

export async function updateBusiness(id: number, input: BusinessUpdateInput): Promise<Business | null> {
	const db = await ensureSchema();
	const sets: string[] = [];
	const params: (string | number)[] = [];

	for (const [key, rawValue] of Object.entries(input)) {
		if (rawValue === undefined) continue;

		if (key === 'name') {
			const trimmed = String(rawValue).trim();
			if (!trimmed) throw new Error('Назва не може бути порожньою');
			sets.push('name = ?');
			params.push(trimmed);
			continue;
		}

		if (key === 'region') {
			if (!isValidRegion(rawValue)) throw new Error('Некоректна область');
			sets.push('region = ?');
			params.push(rawValue);
			continue;
		}

		if (key === 'status') {
			if (!isBusinessStatus(rawValue)) throw new Error('Некоректний статус');
			sets.push('status = ?');
			params.push(rawValue);
			continue;
		}

		if (key === 'amount') {
			const num = Number(rawValue);
			if (!Number.isFinite(num)) throw new Error('Некоректна сума');
			sets.push('amount = ?');
			params.push(Math.max(0, Math.round(num)));
			continue;
		}

		if (key === 'calls_count') {
			const num = Number(rawValue);
			if (!Number.isFinite(num)) throw new Error('Некоректна кількість дзвінків');
			sets.push('calls_count = ?');
			params.push(Math.max(0, Math.round(num)));
			continue;
		}

		if (STRING_FIELDS.has(key)) {
			sets.push(`${key} = ?`);
			params.push(String(rawValue).trim());
		}
	}

	if (sets.length === 0) return getBusinessById(id);

	sets.push("updated_at = datetime('now')");
	params.push(id);

	const row = await db
		.prepare(
			`UPDATE businesses SET ${sets.join(', ')} WHERE id = ?
			RETURNING id, name, region, city, address, category, phone, contact_person, website,
				status, amount, calls_count, next_call_at, note, created_at, updated_at`,
		)
		.bind(...params)
		.first<Business>();

	return row ?? null;
}

export async function deleteBusiness(id: number): Promise<boolean> {
	const db = await ensureSchema();
	const [, , deleteRes] = await db.batch([
		db.prepare('DELETE FROM todos WHERE business_id = ?').bind(id),
		db.prepare('DELETE FROM call_logs WHERE business_id = ?').bind(id),
		db.prepare('DELETE FROM businesses WHERE id = ?').bind(id),
	]);
	return (deleteRes.meta.changes ?? 0) > 0;
}

export async function listTodos(businessId?: number): Promise<TodoItem[]> {
	const db = await ensureSchema();
	const whereClause = businessId ? 'WHERE t.business_id = ?' : '';
	const sql = `SELECT t.id, t.business_id, b.name AS business_name, b.city AS business_city,
		t.title, t.due_date, t.priority, t.done, t.created_at
		FROM todos t
		LEFT JOIN businesses b ON b.id = t.business_id
		${whereClause}
		ORDER BY t.done ASC,
			CASE t.priority WHEN 'high' THEN 0 WHEN 'normal' THEN 1 ELSE 2 END ASC,
			CASE WHEN t.due_date = '' THEN '9999-12-31' ELSE t.due_date END ASC,
			t.id DESC
		LIMIT 200`;

	const stmt = businessId ? db.prepare(sql).bind(businessId) : db.prepare(sql);
	const res = await stmt.all<TodoItem>();
	return res.results;
}

export async function createTodo(input: {
	business_id?: number | null;
	title: string;
	due_date?: string;
	priority?: TodoPriority;
}): Promise<TodoItem> {
	const db = await ensureSchema();
	const title = input.title.trim();
	if (!title) throw new Error('Текст завдання обовʼязковий');

	const priority: TodoPriority = isTodoPriority(input.priority) ? input.priority : 'normal';
	const businessId = input.business_id && input.business_id > 0 ? input.business_id : null;

	const inserted = await db
		.prepare(
			`INSERT INTO todos (business_id, title, due_date, priority, done, created_at)
			 VALUES (?, ?, ?, ?, 0, datetime('now'))
			 RETURNING id`,
		)
		.bind(businessId, title, (input.due_date ?? '').trim(), priority)
		.first<{ id: number }>();

	if (!inserted) throw new Error('Не вдалося створити завдання');

	const full = await db
		.prepare(
			`SELECT t.id, t.business_id, b.name AS business_name, b.city AS business_city,
			t.title, t.due_date, t.priority, t.done, t.created_at
			FROM todos t LEFT JOIN businesses b ON b.id = t.business_id
			WHERE t.id = ?`,
		)
		.bind(inserted.id)
		.first<TodoItem>();

	if (!full) throw new Error('Завдання не знайдено');
	return full;
}

export async function updateTodo(
	id: number,
	input: { done?: boolean; title?: string; due_date?: string; priority?: TodoPriority },
): Promise<TodoItem | null> {
	const db = await ensureSchema();
	const sets: string[] = [];
	const params: (string | number)[] = [];

	if (input.done !== undefined) {
		sets.push('done = ?');
		params.push(input.done ? 1 : 0);
	}
	if (input.title !== undefined) {
		const trimmed = input.title.trim();
		if (!trimmed) throw new Error('Текст завдання не може бути порожнім');
		sets.push('title = ?');
		params.push(trimmed);
	}
	if (input.due_date !== undefined) {
		sets.push('due_date = ?');
		params.push(input.due_date.trim());
	}
	if (input.priority !== undefined) {
		if (!isTodoPriority(input.priority)) throw new Error('Некоректний пріоритет');
		sets.push('priority = ?');
		params.push(input.priority);
	}

	if (sets.length === 0) return null;
	params.push(id);

	await db.prepare(`UPDATE todos SET ${sets.join(', ')} WHERE id = ?`).bind(...params).run();

	const updated = await db
		.prepare(
			`SELECT t.id, t.business_id, b.name AS business_name, b.city AS business_city,
			t.title, t.due_date, t.priority, t.done, t.created_at
			FROM todos t LEFT JOIN businesses b ON b.id = t.business_id
			WHERE t.id = ?`,
		)
		.bind(id)
		.first<TodoItem>();

	return updated ?? null;
}

export async function deleteTodo(id: number): Promise<boolean> {
	const db = await ensureSchema();
	const res = await db.prepare('DELETE FROM todos WHERE id = ?').bind(id).run();
	return (res.meta.changes ?? 0) > 0;
}

export async function listCallLogs(businessId: number): Promise<CallLog[]> {
	const db = await ensureSchema();
	const res = await db
		.prepare(
			`SELECT id, business_id, outcome, summary, created_at
			FROM call_logs WHERE business_id = ? ORDER BY created_at DESC, id DESC LIMIT 100`,
		)
		.bind(businessId)
		.all<CallLog>();
	return res.results;
}

export async function logCall(input: {
	business_id: number;
	outcome: CallOutcome;
	summary?: string;
	next_call_at?: string;
}): Promise<{ call: CallLog; business: Business | null }> {
	const db = await ensureSchema();
	if (!isCallOutcome(input.outcome)) throw new Error('Некоректний результат дзвінка');

	const summary = (input.summary ?? '').trim();
	const isRealCall = input.outcome !== 'note';

	const call = await db
		.prepare(
			`INSERT INTO call_logs (business_id, outcome, summary, created_at)
			 VALUES (?, ?, ?, datetime('now'))
			 RETURNING id, business_id, outcome, summary, created_at`,
		)
		.bind(input.business_id, input.outcome, summary)
		.first<CallLog>();

	if (!call) throw new Error('Не вдалося зберегти дзвінок');

	const sets: string[] = ["updated_at = datetime('now')"];
	const params: (string | number)[] = [];

	if (isRealCall) {
		sets.push('calls_count = calls_count + 1');
		sets.push('status = ?');
		params.push(input.outcome);
	}
	if (input.next_call_at !== undefined) {
		sets.push('next_call_at = ?');
		params.push(input.next_call_at.trim());
	}
	if (summary.length > 0) {
		sets.push('note = ?');
		params.push(summary);
	}

	params.push(input.business_id);

	const business = await db
		.prepare(
			`UPDATE businesses SET ${sets.join(', ')} WHERE id = ?
			RETURNING id, name, region, city, address, category, phone, contact_person, website,
				status, amount, calls_count, next_call_at, note, created_at, updated_at`,
		)
		.bind(...params)
		.first<Business>();

	return { call, business: business ?? null };
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
	const db = await ensureSchema();
	const today = getTodayIsoDate();

	const [totalsRow, regionRows, queueRows] = await Promise.all([
		db
			.prepare(
				`SELECT
					COUNT(*) AS totalBusinesses,
					SUM(CASE WHEN (next_call_at != '' AND next_call_at <= ?) OR status = 'callback' THEN 1 ELSE 0 END) AS dueTodayCount,
					SUM(CASE WHEN status IN ('interested', 'proposal', 'callback') THEN 1 ELSE 0 END) AS activePipelineCount,
					SUM(CASE WHEN status = 'won' THEN 1 ELSE 0 END) AS wonCount,
					COALESCE(SUM(CASE WHEN status IN ('interested', 'proposal', 'callback') THEN amount ELSE 0 END), 0) AS pipelineAmount,
					COALESCE(SUM(CASE WHEN status = 'won' THEN amount ELSE 0 END), 0) AS wonAmount
				FROM businesses`,
			)
			.bind(today)
			.first<{
				totalBusinesses: number;
				dueTodayCount: number | null;
				activePipelineCount: number | null;
				wonCount: number | null;
				pipelineAmount: number;
				wonAmount: number;
			}>(),
		db
			.prepare(
				`SELECT
					region,
					COUNT(*) AS total,
					SUM(CASE WHEN status = 'won' THEN 1 ELSE 0 END) AS won,
					SUM(CASE WHEN status IN ('interested', 'proposal', 'callback') THEN 1 ELSE 0 END) AS active,
					COALESCE(SUM(amount), 0) AS amount
				FROM businesses
				WHERE region != ''
				GROUP BY region`,
			)
			.all<RegionStat>(),
		db
			.prepare(
				`SELECT id, name, region, city, address, category, phone, contact_person, website,
					status, amount, calls_count, next_call_at, note, created_at, updated_at
				FROM businesses
				WHERE status NOT IN ('won', 'lost')
				ORDER BY
					CASE
						WHEN next_call_at != '' AND next_call_at <= ? THEN 0
						WHEN status = 'callback' THEN 1
						WHEN status = 'new' THEN 2
						ELSE 3
					END ASC,
					CASE WHEN next_call_at = '' THEN '9999-12-31' ELSE next_call_at END ASC,
					updated_at DESC
				LIMIT 12`,
			)
			.bind(today)
			.all<Business>(),
	]);

	return {
		totalBusinesses: totalsRow?.totalBusinesses ?? 0,
		dueTodayCount: totalsRow?.dueTodayCount ?? 0,
		activePipelineCount: totalsRow?.activePipelineCount ?? 0,
		wonCount: totalsRow?.wonCount ?? 0,
		pipelineAmount: totalsRow?.pipelineAmount ?? 0,
		wonAmount: totalsRow?.wonAmount ?? 0,
		regionStats: regionRows.results,
		callQueue: queueRows.results,
	};
}

export async function listCallScripts(): Promise<CallScript[]> {
	const db = await ensureSchema();
	const res = await db
		.prepare('SELECT id, title, category, content, updated_at FROM call_scripts ORDER BY updated_at DESC, id ASC')
		.all<CallScript>();
	return res.results;
}

export async function createCallScript(input: {
	title: string;
	category?: string;
	content?: string;
}): Promise<CallScript> {
	const db = await ensureSchema();
	const title = input.title.trim();
	if (!title) throw new Error('Назва скрипту обовʼязкова');

	const row = await db
		.prepare(
			`INSERT INTO call_scripts (title, category, content, updated_at)
			 VALUES (?, ?, ?, datetime('now'))
			 RETURNING id, title, category, content, updated_at`,
		)
		.bind(title, (input.category ?? '').trim(), input.content ?? '')
		.first<CallScript>();

	if (!row) throw new Error('Не вдалося створити скрипт');
	return row;
}

export async function updateCallScript(
	id: number,
	input: { title?: string; category?: string; content?: string },
): Promise<CallScript | null> {
	const db = await ensureSchema();
	const sets: string[] = [];
	const params: (string | number)[] = [];

	if (input.title !== undefined) {
		const trimmed = input.title.trim();
		if (!trimmed) throw new Error('Назва скрипту не може бути порожньою');
		sets.push('title = ?');
		params.push(trimmed);
	}
	if (input.category !== undefined) {
		sets.push('category = ?');
		params.push(input.category.trim());
	}
	if (input.content !== undefined) {
		sets.push('content = ?');
		params.push(input.content);
	}

	if (sets.length === 0) return null;
	sets.push("updated_at = datetime('now')");
	params.push(id);

	const row = await db
		.prepare(
			`UPDATE call_scripts SET ${sets.join(', ')} WHERE id = ?
			 RETURNING id, title, category, content, updated_at`,
		)
		.bind(...params)
		.first<CallScript>();

	return row ?? null;
}

export async function deleteCallScript(id: number): Promise<boolean> {
	const db = await ensureSchema();
	const res = await db.prepare('DELETE FROM call_scripts WHERE id = ?').bind(id).run();
	return (res.meta.changes ?? 0) > 0;
}
