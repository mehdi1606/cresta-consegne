import "server-only";
import { db } from "./db";

export type Task = { id: number; text: string; room: string; doneAt: Date | null; doneBy: string | null };
export type Read = { userId: number; name: string; readAt: Date };
export type Handover = {
  id: number; authorId: number; author: string; shift: string; shiftDate: Date; urgent: boolean;
  arrivals: string; departures: string; guests: string; issues: string;
  cash: string | null; cashNote: string; notes: string;
  createdAt: Date; updatedAt: Date | null; tasks: Task[]; reads: Read[];
};
export type HandoverRow = {
  id: number; author: string; authorId: number; shift: string; shiftDate: Date; urgent: boolean;
  createdAt: Date; openTasks: number; totalTasks: number; readByMe: boolean; excerpt: string;
};

const row = (h: Record<string, any>) => ({
  id: h.id, authorId: h.author_id, author: h.author, shift: h.shift, shiftDate: h.shift_date, urgent: h.urgent,
  arrivals: h.arrivals, departures: h.departures, guests: h.guests, issues: h.issues,
  cash: h.cash, cashNote: h.cash_note, notes: h.notes, createdAt: h.created_at, updatedAt: h.updated_at,
});

export async function getHandover(id: number): Promise<Handover | null> {
  const sql = await db();
  const [h] = await sql`select h.*, u.name as author from handovers h join users u on u.id = h.author_id where h.id = ${id}`;
  if (!h) return null;
  const tasks = await sql`select t.id, t.text, t.room, t.done_at, u.name as done_by from tasks t left join users u on u.id = t.done_by
    where t.handover_id = ${id} order by t.position, t.id`;
  const reads = await sql`select r.user_id, u.name, r.read_at from reads r join users u on u.id = r.user_id
    where r.handover_id = ${id} order by r.read_at`;
  return {
    ...row(h),
    tasks: tasks.map((t) => ({ id: t.id, text: t.text, room: t.room, doneAt: t.done_at, doneBy: t.done_by })),
    reads: reads.map((r) => ({ userId: r.user_id, name: r.name, readAt: r.read_at })),
  };
}

export type Filters = { q?: string; author?: number; shift?: string; from?: string; to?: string; unread?: boolean };

export async function listHandovers(me: number, f: Filters = {}, limit = 30, offset = 0): Promise<{ rows: HandoverRow[]; total: number }> {
  const sql = await db();
  const like = f.q ? `%${f.q.replace(/[%_\\]/g, (c) => "\\" + c)}%` : null;
  const where = sql`where true
    ${like ? sql`and (h.notes ilike ${like} or h.arrivals ilike ${like} or h.departures ilike ${like} or h.guests ilike ${like}
      or h.issues ilike ${like} or h.cash_note ilike ${like} or exists (select 1 from tasks t where t.handover_id = h.id and (t.text ilike ${like} or t.room ilike ${like})))` : sql``}
    ${f.author ? sql`and h.author_id = ${f.author}` : sql``}
    ${f.shift ? sql`and h.shift = ${f.shift}` : sql``}
    ${f.from ? sql`and h.shift_date >= ${f.from}` : sql``}
    ${f.to ? sql`and h.shift_date <= ${f.to}` : sql``}
    ${f.unread ? sql`and h.author_id <> ${me} and not exists (select 1 from reads r where r.handover_id = h.id and r.user_id = ${me})` : sql``}`;
  const [{ total }] = await sql`select count(*)::int as total from handovers h ${where}`;
  const rows = await sql`
    select h.id, h.author_id, u.name as author, h.shift, h.shift_date, h.urgent, h.created_at,
      (select count(*)::int from tasks t where t.handover_id = h.id and t.done_at is null) as open_tasks,
      (select count(*)::int from tasks t where t.handover_id = h.id) as total_tasks,
      (h.author_id = ${me} or exists (select 1 from reads r where r.handover_id = h.id and r.user_id = ${me})) as read_by_me,
      left(regexp_replace(coalesce(nullif(h.notes,''), nullif(h.issues,''), nullif(h.guests,''), nullif(h.arrivals,''), nullif(h.departures,''), ''), '\\s+', ' ', 'g'), 160) as excerpt
    from handovers h join users u on u.id = h.author_id ${where}
    order by h.created_at desc limit ${limit} offset ${offset}`;
  return {
    total,
    rows: rows.map((r) => ({
      id: r.id, author: r.author, authorId: r.author_id, shift: r.shift, shiftDate: r.shift_date, urgent: r.urgent,
      createdAt: r.created_at, openTasks: r.open_tasks, totalTasks: r.total_tasks, readByMe: r.read_by_me, excerpt: r.excerpt,
    })),
  };
}

export type OpenTask = { id: number; text: string; room: string; handoverId: number; author: string; shift: string; shiftDate: Date; createdAt: Date };
export async function openTasks(): Promise<OpenTask[]> {
  const sql = await db();
  const rows = await sql`select t.id, t.text, t.room, t.handover_id, u.name as author, h.shift, h.shift_date, t.created_at
    from tasks t join handovers h on h.id = t.handover_id join users u on u.id = h.author_id
    where t.done_at is null order by t.created_at asc, t.position limit 100`;
  return rows.map((r) => ({ id: r.id, text: r.text, room: r.room, handoverId: r.handover_id, author: r.author, shift: r.shift, shiftDate: r.shift_date, createdAt: r.created_at }));
}

export type Account = { id: number; username: string; name: string; email: string; role: "reception" | "manager"; active: boolean; mustChange: boolean };

/** Accounts that can sign in (login tiles). */
export async function users(): Promise<Account[]> {
  return (await accounts()).filter((u) => u.active);
}

/** Every account, disabled ones too (manager page). */
export async function accounts(): Promise<Account[]> {
  const sql = await db();
  const rows = await sql`select id, username, name, email, role, active, must_change from users
    order by active desc, (role = 'manager'), name`;
  return rows.map((r) => ({ id: r.id, username: r.username, name: r.name, email: r.email ?? "", role: r.role, active: r.active, mustChange: r.must_change }));
}
