import Link from "next/link";
import { ListTodo, PenLine } from "lucide-react";
import { HandoverList, HandoverView, TaskItem } from "@/components/handover";
import { requireUser } from "@/lib/auth";
import { getHandover, listHandovers, openTasks } from "@/lib/data";
import { guessShift, longDay, shiftLabel } from "@/lib/format";

export const metadata = { title: "Bacheca" };

export default async function Board() {
  const me = await requireUser();
  const [{ rows: unread }, { rows: recent }, tasks] = await Promise.all([
    listHandovers(me.id, { unread: true }, 10),
    listHandovers(me.id, {}, 8),
    openTasks(),
  ]);
  // what to show big: the oldest unread handover from colleagues, else the latest one
  const focusId = unread.length ? unread[unread.length - 1].id : recent[0]?.id;
  const focus = focusId ? await getHandover(focusId) : null;
  const g = guessShift();
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", hour: "2-digit", hourCycle: "h23" }).format(new Date()));
  const hello = hour < 12 ? "Buongiorno" : hour < 18 ? "Buon pomeriggio" : "Buonasera";

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0">
        <p className="eyebrow">{longDay(new Date())}</p>
        <h1 className="mt-1 font-serif text-[38px] leading-tight sm:text-[44px]">{hello}, {me.name.split(" ")[0]}</h1>
        <p className="mt-2 text-[15px] text-ink-2">
          {unread.length
            ? <>Hai <b className="font-medium">{unread.length} {unread.length === 1 ? "consegna" : "consegne"} da leggere</b> prima di iniziare.</>
            : "Sei aggiornato su tutte le consegne."}
        </p>

        <div className="mt-6">
          {focus ? (
            <>
              <p className="mb-3 text-[13px] font-medium uppercase tracking-[0.14em] text-muted">
                {unread.length ? "Da leggere" : "Ultima consegna"}
                {unread.length > 1 && <span className="normal-case tracking-normal"> · la più vecchia per prima</span>}
              </p>
              <HandoverView h={focus} me={me.id} />
            </>
          ) : (
            <div className="card p-8 text-center">
              <p className="font-serif text-[26px]">Nessuna consegna per ora</p>
              <p className="mt-2 text-[15px] text-muted">A fine turno scrivi la prima consegna per il collega che arriva.</p>
            </div>
          )}
        </div>
      </div>

      <aside className="space-y-8">
        <Link href="/nuova" className="card flex items-center gap-4 !border-deep !bg-deep p-5 text-white transition hover:!bg-deep-2">
          <span className="grid size-11 place-items-center rounded-full bg-gold-2 text-deep"><PenLine className="size-5" /></span>
          <span>
            <span className="block font-serif text-[22px] leading-tight">Chiudi il turno</span>
            <span className="text-[13px] text-white/70">Scrivi la consegna · {shiftLabel(g.shift)}</span>
          </span>
        </Link>

        <section>
          <h2 className="mb-3 flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.14em] text-muted"><ListTodo className="size-4" />Da fare ({tasks.length})</h2>
          {tasks.length ? (
            <ul className="card space-y-3.5 p-5">
              {tasks.map((t) => (
                <TaskItem key={t.id} t={t} compact sub={
                  <Link href={`/consegna/${t.handoverId}`} className="mt-0.5 block text-[12px] text-muted hover:text-gold">
                    {t.author} · {shiftLabel(t.shift)} {longDay(t.shiftDate)}
                  </Link>} />
              ))}
            </ul>
          ) : <p className="card p-5 text-[14px] text-muted">Nessuna attività in sospeso.</p>}
        </section>

        <section>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-[13px] font-medium uppercase tracking-[0.14em] text-muted">Consegne recenti</h2>
            <Link href="/storico" className="text-[13px] text-gold hover:underline">Vedi tutte</Link>
          </div>
          <HandoverList rows={recent} empty="Ancora nessuna consegna." />
        </section>
      </aside>
    </div>
  );
}
