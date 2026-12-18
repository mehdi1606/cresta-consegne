import Link from "next/link";
import { AlertTriangle, BedDouble, Check, CheckCheck, Eye, LogIn, LogOut, Pencil, Users, Wallet, Wrench, NotebookPen, ListTodo } from "lucide-react";
import { markRead, toggleTask } from "@/app/actions";
import { Submit } from "@/components/submit";
import type { Handover, HandoverRow } from "@/lib/data";
import { euro, longDay, shiftLabel, time, when } from "@/lib/format";

export function ShiftBadge({ shift, date }: { shift: string; date: Date }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-gold-3/60 px-3 py-1 text-[13px] font-medium text-ink">
      {shiftLabel(shift)} <span className="font-normal text-ink-2">· {longDay(date)}</span>
    </span>
  );
}

export function Urgent() {
  return <span className="inline-flex items-center gap-1.5 rounded-full bg-alert px-3 py-1 text-[12px] font-medium uppercase tracking-wider text-white"><AlertTriangle className="size-3.5" />Urgente</span>;
}

const SECTIONS = [
  { key: "arrivals", label: "Arrivi", icon: LogIn },
  { key: "departures", label: "Partenze", icon: LogOut },
  { key: "guests", label: "Clienti da seguire", icon: Users },
  { key: "issues", label: "Problemi e manutenzione", icon: Wrench },
  { key: "notes", label: "Note del turno", icon: NotebookPen },
] as const;

function Block({ icon: I, label, children }: { icon: typeof LogIn; label: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line pt-5">
      <h3 className="flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.14em] text-gold"><I className="size-4" />{label}</h3>
      <div className="mt-2.5">{children}</div>
    </section>
  );
}

export function TaskItem({ t, compact, sub }: { t: { id: number; text: string; room: string; doneAt?: Date | null; doneBy?: string | null }; compact?: boolean; sub?: React.ReactNode }) {
  const done = !!t.doneAt;
  return (
    <li className="flex items-start gap-3">
      <form action={toggleTask}>
        <input type="hidden" name="id" value={t.id} />
        <button aria-label={done ? "Segna come da fare" : "Segna come fatto"}
          className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border transition ${done ? "border-ok bg-ok text-white" : "border-gold-2 bg-white hover:bg-gold-3/40"}`}>
          {done && <Check className="size-4" />}
        </button>
      </form>
      <div className="min-w-0 flex-1">
        <p className={`text-[15px] leading-snug ${done ? "text-muted line-through" : ""}`}>
          {t.room && <span className="mr-2 inline-flex items-center gap-1 rounded-md bg-deep px-1.5 py-0.5 align-[1px] text-[12px] font-medium text-white"><BedDouble className="size-3" />{t.room}</span>}
          {t.text}
        </p>
        {done && !compact && <p className="mt-0.5 text-[12px] text-ok">Fatto da {t.doneBy} · {when(t.doneAt!)}</p>}
        {sub}
      </div>
    </li>
  );
}

export function HandoverView({ h, me, full = true }: { h: Handover; me: number; full?: boolean }) {
  const mine = h.authorId === me;
  const read = mine || h.reads.some((r) => r.userId === me);
  const sections = SECTIONS.filter((s) => h[s.key]);
  return (
    <article className="card p-5 sm:p-7">
      <div className="flex flex-wrap items-center gap-2">
        <ShiftBadge shift={h.shift} date={h.shiftDate} />
        {h.urgent && <Urgent />}
        {mine && full && (
          <Link href={`/consegna/${h.id}/modifica`} className="btn btn-ghost ml-auto !px-3.5 !py-1.5 !text-[12px]"><Pencil className="size-3.5" />Modifica</Link>
        )}
      </div>
      <p className="mt-3 text-[14px] text-muted">
        Scritta da <b className="font-medium text-ink">{h.author}</b> · {when(h.createdAt)}
        {h.updatedAt && <> · modificata {when(h.updatedAt)}</>}
      </p>

      <div className="mt-5 space-y-5">
        {sections.map(({ key, label, icon }) => (
          <Block key={key} icon={icon} label={label}><p className="whitespace-pre-wrap text-[15.5px] leading-relaxed">{h[key]}</p></Block>
        ))}
        {(h.cash !== null || h.cashNote) && (
          <Block icon={Wallet} label="Cassa">
            {h.cash !== null && <p className="font-serif text-[30px] leading-none">{euro(h.cash)}</p>}
            {h.cashNote && <p className="mt-2 whitespace-pre-wrap text-[15.5px] leading-relaxed">{h.cashNote}</p>}
          </Block>
        )}
        {h.tasks.length > 0 && (
          <Block icon={ListTodo} label={(() => { const n = h.tasks.filter((t) => !t.doneAt).length; return `Da fare · ${n ? `${n} ${n === 1 ? "aperta" : "aperte"}` : "tutto fatto"}`; })()}>
            <ul className="space-y-3">{h.tasks.map((t) => <TaskItem key={t.id} t={t} />)}</ul>
          </Block>
        )}
      </div>

      <footer className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
        <div className="flex min-w-0 flex-1 items-center gap-2 text-[13px] text-muted">
          <Eye className="size-4 shrink-0" />
          {h.reads.length ? <span>Letta da {h.reads.map((r) => `${r.name} (${time(r.readAt)})`).join(", ")}</span> : <span>Non ancora letta</span>}
        </div>
        {!read && (
          <form action={markRead}>
            <input type="hidden" name="id" value={h.id} />
            <Submit className="btn btn-gold" pending="…"><CheckCheck className="size-4" />Ho letto</Submit>
          </form>
        )}
      </footer>
    </article>
  );
}

export function HandoverList({ rows, empty }: { rows: HandoverRow[]; empty: string }) {
  if (!rows.length) return <p className="card p-6 text-[15px] text-muted">{empty}</p>;
  return (
    <ul className="card divide-y divide-line overflow-hidden">
      {rows.map((r) => (
        <li key={r.id}>
          <Link href={`/consegna/${r.id}`} className="flex gap-3 px-4 py-3.5 transition hover:bg-white sm:px-5">
            <span className={`mt-2 size-2 shrink-0 rounded-full ${r.readByMe ? "bg-transparent" : "bg-gold"}`} title={r.readByMe ? "" : "Da leggere"} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px]">
                <b className={`font-medium ${r.readByMe ? "" : "text-ink"}`}>{shiftLabel(r.shift)} · {longDay(r.shiftDate)}</b>
                {r.urgent && <span className="rounded-full bg-alert px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-white">Urgente</span>}
                {r.openTasks > 0 && <span className="rounded-full bg-gold-3/70 px-2 py-0.5 text-[12px]">{r.openTasks} da fare</span>}
              </div>
              <p className="mt-0.5 text-[13px] text-muted">{r.author} · {when(r.createdAt)}</p>
              {r.excerpt && <p className="mt-1 line-clamp-1 text-[14px] text-ink-2">{r.excerpt}</p>}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
