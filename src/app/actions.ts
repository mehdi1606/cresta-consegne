"use server";
import { compare, hash } from "bcryptjs";
import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSession, currentUser, destroySession, requireManager, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { SHIFTS } from "@/lib/format";

export type State = { error?: string; ok?: string; secret?: string } | undefined;
const str = (f: FormData, k: string, max = 5000) => String(f.get(k) ?? "").trim().slice(0, max);

/* ── accesso ── */

export async function login(_: State, f: FormData): Promise<State> {
  const username = str(f, "username", 40);
  const password = String(f.get("password") ?? "");
  const sql = await db();
  const [u] = await sql`select id, password_hash, sv, failed, locked_until from users where username = ${username} and active`;
  if (!u) return { error: "Seleziona il tuo account." };
  if (u.locked_until && new Date(u.locked_until) > new Date())
    return { error: "Troppi tentativi. Riprova tra qualche minuto." };
  if (!(await compare(password, u.password_hash))) {
    const failed = u.failed + 1;
    await sql`update users set failed = ${failed >= 5 ? 0 : failed},
      locked_until = ${failed >= 5 ? sql`now() + interval '5 minutes'` : sql`null`} where id = ${u.id}`;
    return { error: failed >= 5 ? "Troppi tentativi. Account bloccato per 5 minuti." : "Password errata." };
  }
  await sql`update users set failed = 0, locked_until = null where id = ${u.id}`;
  await createSession(u.id, u.sv);
  redirect("/");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

async function setPassword(id: number, pw: string, mustChange: boolean) {
  const sql = await db();
  const [u] = await sql`update users set password_hash = ${await hash(pw, 10)}, must_change = ${mustChange}, sv = sv + 1,
    failed = 0, locked_until = null where id = ${id} returning sv`;
  return u.sv as number;
}

function checkNew(pw: string, confirm: string) {
  if (pw.length < 8) return "La password deve avere almeno 8 caratteri.";
  if (pw !== confirm) return "Le due password non coincidono.";
}

export async function firstPassword(_: State, f: FormData): Promise<State> {
  const me = await currentUser();
  if (!me) redirect("/login");
  const pw = String(f.get("password") ?? ""), err = checkNew(pw, String(f.get("confirm") ?? ""));
  if (err) return { error: err };
  const name = str(f, "name", 40);
  const sql = await db();

  if (name) await sql`update users set name = ${name} where id = ${me.id}`;
  await createSession(me.id, await setPassword(me.id, pw, false));
  redirect("/");
}

export async function changePassword(_: State, f: FormData): Promise<State> {
  const me = await requireUser();
  const sql = await db();
  const [u] = await sql`select password_hash from users where id = ${me.id}`;
  if (!(await compare(String(f.get("current") ?? ""), u.password_hash))) return { error: "La password attuale non è corretta." };
  const pw = String(f.get("password") ?? ""), err = checkNew(pw, String(f.get("confirm") ?? ""));
  if (err) return { error: err };
  await createSession(me.id, await setPassword(me.id, pw, false));
  return { ok: "Password aggiornata." };
}

export async function renameUser(_: State, f: FormData): Promise<State> {
  const me = await requireUser();
  const name = str(f, "name", 40);
  if (!name) return { error: "Il nome non può essere vuoto." };
  const sql = await db();
  await sql`update users set name = ${name} where id = ${me.id}`;
  revalidatePath("/", "layout");
  return { ok: "Nome aggiornato." };
}

/* ── gestione account (solo manager) ── */

function tempPassword() {
  const abc = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from({ length: 10 }, () => abc[randomInt(abc.length)]).join("");
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = ["reception", "manager"];

/** Manager gives an account a temporary password, to be changed at the next login. */
export async function resetPassword(_: State, f: FormData): Promise<State> {
  const me = await requireManager();
  const id = Number(f.get("id"));
  if (id === me.id) return { error: "Per il tuo account usa «Cambia password» in Account." };
  const temp = tempPassword();
  await setPassword(id, temp, true);
  revalidatePath("/gestione");
  return { ok: "Password temporanea creata. Dovrà sceglierne una nuova al primo accesso.", secret: temp };
}

export async function createAccount(_: State, f: FormData): Promise<State> {
  await requireManager();
  const name = str(f, "name", 40), email = str(f, "email", 120).toLowerCase(), role = str(f, "role", 20);
  if (!name) return { error: "Scrivi il nome." };
  if (!EMAIL.test(email)) return { error: "Email non valida." };
  if (!ROLES.includes(role)) return { error: "Ruolo non valido." };
  const sql = await db();
  const [dup] = await sql`select 1 from users where username = ${email} or lower(email) = ${email}`;
  if (dup) return { error: "Esiste già un account con questa email." };
  const temp = tempPassword();
  await sql`insert into users (username, email, name, role, password_hash, must_change)
    values (${email}, ${email}, ${name}, ${role}, ${await hash(temp, 10)}, true)`;
  revalidatePath("/", "layout");
  return { ok: `Account creato per ${name}. Password temporanea:`, secret: temp };
}

export async function updateAccount(_: State, f: FormData): Promise<State> {
  const me = await requireManager();
  const id = Number(f.get("id"));
  const name = str(f, "name", 40), email = str(f, "email", 120).toLowerCase(), role = str(f, "role", 20);
  if (!name) return { error: "Il nome non può essere vuoto." };
  if (!EMAIL.test(email)) return { error: "Email non valida." };
  if (!ROLES.includes(role)) return { error: "Ruolo non valido." };
  if (id === me.id && role !== "manager") return { error: "Non puoi togliere a te stesso il ruolo di manager." };
  const sql = await db();
  const [dup] = await sql`select 1 from users where id <> ${id} and (username = ${email} or lower(email) = ${email})`;
  if (dup) return { error: "Esiste già un account con questa email." };
  await sql`update users set name = ${name}, email = ${email}, username = ${email}, role = ${role} where id = ${id}`;
  revalidatePath("/", "layout");
  return { ok: "Account aggiornato." };
}

export async function setActive(f: FormData) {
  const me = await requireManager();
  const id = Number(f.get("id")), active = f.get("active") === "1";
  if (id === me.id) return;
  const sql = await db();
  // disabling also signs the person out everywhere
  await sql`update users set active = ${active}, sv = sv + 1 where id = ${id}`;
  revalidatePath("/", "layout");
}

/* ── consegne ── */

const FIELDS = ["arrivals", "departures", "guests", "issues", "cash_note", "notes"] as const;

export async function saveHandover(_: State, f: FormData): Promise<State> {
  const me = await requireUser();
  const id = Number(f.get("id")) || null;
  const shift = str(f, "shift", 20);
  const date = str(f, "shift_date", 10);
  if (!SHIFTS.some((s) => s.id === shift)) return { error: "Scegli il turno." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Data del turno non valida." };
  const v = Object.fromEntries(FIELDS.map((k) => [k, str(f, k)])) as Record<(typeof FIELDS)[number], string>;
  const cashRaw = str(f, "cash", 20).replace(/\s|€/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  const cash = cashRaw === "" ? null : Number(cashRaw);
  if (cash !== null && !Number.isFinite(cash)) return { error: "Importo della cassa non valido." };
  const taskIds = f.getAll("task_id").map(Number), texts = f.getAll("task_text").map((x) => String(x).trim().slice(0, 500)),
    rooms = f.getAll("task_room").map((x) => String(x).trim().slice(0, 20));
  const tasks = texts.map((text, i) => ({ id: taskIds[i] || null, text, room: rooms[i] ?? "", position: i })).filter((t) => t.text);
  if (!Object.values(v).some(Boolean) && cash === null && !tasks.length) return { error: "La consegna è vuota: scrivi almeno una nota." };
  const urgent = f.get("urgent") === "on";

  const sql = await db();
  const hid = await sql.begin(async (tx) => {
    let hid = id;
    if (hid) {
      const [h] = await tx`select author_id from handovers where id = ${hid} for update`;
      if (!h || h.author_id !== me.id) throw new Error("forbidden");
      await tx`update handovers set shift = ${shift}, shift_date = ${date}, urgent = ${urgent}, arrivals = ${v.arrivals},
        departures = ${v.departures}, guests = ${v.guests}, issues = ${v.issues}, cash = ${cash}, cash_note = ${v.cash_note},
        notes = ${v.notes}, updated_at = now() where id = ${hid}`;
      const keep = tasks.filter((t) => t.id).map((t) => t.id as number);
      await tx`delete from tasks where handover_id = ${hid} ${keep.length ? tx`and id not in ${tx(keep)}` : tx``}`;
    } else {
      [{ id: hid }] = await tx`insert into handovers (author_id, shift, shift_date, urgent, arrivals, departures, guests, issues, cash, cash_note, notes)
        values (${me.id}, ${shift}, ${date}, ${urgent}, ${v.arrivals}, ${v.departures}, ${v.guests}, ${v.issues}, ${cash}, ${v.cash_note}, ${v.notes})
        returning id`;
    }
    for (const t of tasks) {
      if (t.id) await tx`update tasks set text = ${t.text}, room = ${t.room}, position = ${t.position} where id = ${t.id} and handover_id = ${hid}`;
      else await tx`insert into tasks (handover_id, text, room, position) values (${hid}, ${t.text}, ${t.room}, ${t.position})`;
    }
    return hid as number;
  }).catch((e) => (e.message === "forbidden" ? null : Promise.reject(e)));
  if (!hid) return { error: "Puoi modificare solo le tue consegne." };
  revalidatePath("/", "layout");
  redirect(`/consegna/${hid}?salvata=1`);
}

export async function markRead(f: FormData) {
  const me = await requireUser();
  const id = Number(f.get("id"));
  const sql = await db();

  await sql`insert into reads (handover_id, user_id) values (${id}, ${me.id}) on conflict do nothing`;
  revalidatePath("/", "layout");
}

export async function toggleTask(f: FormData) {
  const me = await requireUser();
  const id = Number(f.get("id"));
  const sql = await db();

  await sql`update tasks set done_at = case when done_at is null then now() end,
    done_by = case when done_at is null then ${me.id}::int end where id = ${id}`;
  revalidatePath("/", "layout");
}

export async function deleteHandover(f: FormData) {
  const me = await requireUser();
  const id = Number(f.get("id"));
  const sql = await db();

  await sql`delete from handovers where id = ${id} and author_id = ${me.id}`;
  revalidatePath("/", "layout");
  redirect("/storico");
}
