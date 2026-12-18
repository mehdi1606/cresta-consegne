import "server-only";
import postgres from "postgres";
import { SEED_ACCOUNTS } from "./seed";

type Sql = ReturnType<typeof postgres>;
const g = globalThis as unknown as { __sql?: Sql; __ready?: Promise<void> };

function conn(): Sql {
  if (!g.__sql) {
    const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
    if (!url) throw new Error("DATABASE_URL non configurato");
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
    g.__sql = postgres(url, { ssl: local ? false : "require", max: 3, prepare: false, idle_timeout: 20, connect_timeout: 15 });
  }
  return g.__sql;
}

const SCHEMA = `
create table if not exists users (
  id serial primary key,
  username text unique not null,
  name text not null,
  password_hash text not null,
  must_change boolean not null default true,
  sv int not null default 0,
  failed int not null default 0,
  locked_until timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists handovers (
  id serial primary key,
  author_id int not null references users(id),
  shift text not null check (shift in ('mattina','pomeriggio','notte')),
  shift_date date not null,
  urgent boolean not null default false,
  arrivals text not null default '',
  departures text not null default '',
  guests text not null default '',
  issues text not null default '',
  cash numeric(10,2),
  cash_note text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
alter table users add column if not exists email text;
alter table users add column if not exists role text not null default 'reception';
alter table users add column if not exists active boolean not null default true;
create index if not exists handovers_created_idx on handovers (created_at desc);
create table if not exists tasks (
  id serial primary key,
  handover_id int not null references handovers(id) on delete cascade,
  text text not null,
  room text not null default '',
  position int not null default 0,
  done_at timestamptz,
  done_by int references users(id),
  created_at timestamptz not null default now()
);
create index if not exists tasks_open_idx on tasks (handover_id) where done_at is null;
create table if not exists reads (
  handover_id int not null references handovers(id) on delete cascade,
  user_id int not null references users(id),
  read_at timestamptz not null default now(),
  primary key (handover_id, user_id)
);
`;

async function migrate(sql: Sql) {
  await sql.unsafe(SCHEMA);
  await sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(424242)`;
    const [{ n }] = await tx`select count(*)::int as n from users`;
    if (n > 0) return; // accounts are created only once, on an empty database
    for (const a of SEED_ACCOUNTS) {
      await tx`insert into users (username, email, name, role, password_hash, must_change)
        values (${a.email.toLowerCase()}, ${a.email.toLowerCase()}, ${a.name}, ${a.role}, ${a.hash}, true)`;
    }
  });
}

/** Connection with the schema in place (created on first use, plus the first accounts). */
export async function db(): Promise<Sql> {
  const sql = conn();
  g.__ready ??= migrate(sql).catch((e) => { g.__ready = undefined; throw e; });
  await g.__ready;
  return sql;
}
