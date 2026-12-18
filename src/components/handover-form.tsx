"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { AlertTriangle, BedDouble, LogIn, LogOut, NotebookPen, Plus, Trash2, Users, Wallet, Wrench, ListTodo } from "lucide-react";
import { saveHandover } from "@/app/actions";
import { Notice, Submit } from "@/components/submit";
import { SHIFTS } from "@/lib/format";

export type FormValues = {
  id?: number; shift: string; shiftDate: string; urgent: boolean;
  arrivals: string; departures: string; guests: string; issues: string; cash: string; cashNote: string; notes: string;
  tasks: { id?: number; text: string; room: string }[];
};

const TEXT = [
  { name: "notes", label: "Note del turno", icon: NotebookPen, rows: 6, hint: "Cosa hai fatto durante il turno, informazioni utili per chi arriva." },
  { name: "arrivals", label: "Arrivi", icon: LogIn, rows: 3, hint: "Check-in fatti o previsti, arrivi tardivi, richieste particolari." },
  { name: "departures", label: "Partenze", icon: LogOut, rows: 3, hint: "Check-out, conti aperti, late check-out, bagagli in deposito." },
  { name: "guests", label: "Clienti da seguire", icon: Users, rows: 3, hint: "VIP, reclami, compleanni, richieste in sospeso." },
  { name: "issues", label: "Problemi e manutenzione", icon: Wrench, rows: 3, hint: "Guasti, camere fuori servizio, interventi chiamati." },
] as const;

type K = (typeof TEXT)[number]["name"];

export function HandoverForm({ initial, draftKey }: { initial: FormValues; draftKey?: string }) {
  const [state, action] = useActionState(saveHandover, undefined);
  const [v, setV] = useState<FormValues>(initial);
  const [restored, setRestored] = useState(false);
  const loaded = useRef(false);

  // autosave a draft of a NEW handover on this computer, so nothing is lost if the page closes
  useEffect(() => {
    if (!draftKey || loaded.current) return;
    loaded.current = true;
    try {
      const d = JSON.parse(localStorage.getItem(draftKey) ?? "null");
      if (d) { setV({ ...initial, ...d, shift: initial.shift, shiftDate: initial.shiftDate }); setRestored(true); }
    } catch {}
  }, [draftKey, initial]);
  useEffect(() => {
    if (!draftKey || !loaded.current) return;
    const t = setTimeout(() => localStorage.setItem(draftKey, JSON.stringify(v)), 400);
    return () => clearTimeout(t);
  }, [v, draftKey]);

  const set = (k: keyof FormValues, val: unknown) => setV((x) => ({ ...x, [k]: val }));
  const setTask = (i: number, k: "text" | "room", val: string) => setV((x) => ({ ...x, tasks: x.tasks.map((t, j) => (j === i ? { ...t, [k]: val } : t)) }));

  return (
    <form action={action} onSubmit={() => draftKey && localStorage.removeItem(draftKey)} className="space-y-6">
      {v.id && <input type="hidden" name="id" value={v.id} />}
      {restored && (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-gold-3/50 px-4 py-3 text-[14px]">
          <span>Bozza ripristinata da questo computer.</span>
          <button type="button" className="underline" onClick={() => { setV(initial); setRestored(false); draftKey && localStorage.removeItem(draftKey); }}>Ricomincia</button>
        </div>
      )}

      <div className="card grid gap-5 p-5 sm:grid-cols-[1fr_200px] sm:p-6">
        <fieldset>
          <legend className="text-[13px] text-muted">Turno</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {SHIFTS.map((s) => (
              <label key={s.id} className={`cursor-pointer rounded-full border px-4 py-2 text-[14px] transition ${v.shift === s.id ? "border-deep bg-deep text-white" : "border-line bg-white hover:border-gold-2"}`}>
                <input type="radio" name="shift" value={s.id} checked={v.shift === s.id} onChange={() => set("shift", s.id)} className="sr-only" />{s.label}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="shift_date" className="text-[13px] text-muted">Data del turno</label>
          <input id="shift_date" name="shift_date" type="date" required value={v.shiftDate} onChange={(e) => set("shiftDate", e.target.value)} className="input mt-2" />
        </div>
        <label className="flex cursor-pointer items-center gap-3 sm:col-span-2">
          <input type="checkbox" name="urgent" checked={v.urgent} onChange={(e) => set("urgent", e.target.checked)} className="size-5 accent-[#a8402f]" />
          <span className="flex items-center gap-2 text-[15px]"><AlertTriangle className="size-4 text-alert" />Segna come <b className="font-medium text-alert">urgente</b></span>
        </label>
      </div>

      <div className="card space-y-6 p-5 sm:p-6">
        {TEXT.map(({ name, label, icon: I, rows, hint }) => (
          <div key={name}>
            <label htmlFor={name} className="flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.14em] text-gold"><I className="size-4" />{label}</label>
            <p className="mt-1 text-[13px] text-muted">{hint}</p>
            <textarea id={name} name={name} rows={rows} maxLength={5000} value={v[name as K]} onChange={(e) => set(name as K, e.target.value)} className="input mt-2 leading-relaxed" />
          </div>
        ))}
      </div>

      <div className="card p-5 sm:p-6">
        <p className="flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.14em] text-gold"><Wallet className="size-4" />Cassa</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-[200px_1fr]">
          <div>
            <label htmlFor="cash" className="text-[13px] text-muted">Fondo cassa (€)</label>
            <input id="cash" name="cash" inputMode="decimal" placeholder="es. 350,00" value={v.cash} onChange={(e) => set("cash", e.target.value)} className="input mt-1.5" />
          </div>
          <div>
            <label htmlFor="cash_note" className="text-[13px] text-muted">Note cassa</label>
            <input id="cash_note" name="cash_note" maxLength={500} placeholder="Differenze, versamenti, POS…" value={v.cashNote} onChange={(e) => set("cashNote", e.target.value)} className="input mt-1.5" />
          </div>
        </div>
      </div>

      <div className="card p-5 sm:p-6">
        <p className="flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.14em] text-gold"><ListTodo className="size-4" />Da fare per il prossimo turno</p>
        <p className="mt-1 text-[13px] text-muted">Restano nella bacheca finché qualcuno non le spunta.</p>
        <ul className="mt-4 space-y-2.5">
          {v.tasks.map((t, i) => (
            <li key={i} className="flex gap-2">
              <input type="hidden" name="task_id" value={t.id ?? ""} />
              <div className="relative w-[92px] shrink-0">
                <BedDouble className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                <input name="task_room" aria-label="Camera" placeholder="Cam." maxLength={20} value={t.room} onChange={(e) => setTask(i, "room", e.target.value)} className="input !pl-9" />
              </div>
              <input name="task_text" aria-label="Attività" placeholder="es. Sveglia alle 6:30, taxi per l'aeroporto…" maxLength={500} value={t.text}
                onChange={(e) => setTask(i, "text", e.target.value)} className="input min-w-0 flex-1"
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); set("tasks", [...v.tasks.slice(0, i + 1), { text: "", room: "" }, ...v.tasks.slice(i + 1)]); } }} />
              <button type="button" aria-label="Rimuovi" onClick={() => set("tasks", v.tasks.filter((_, j) => j !== i))}
                className="grid size-[46px] shrink-0 place-items-center rounded-xl text-muted hover:bg-alert/10 hover:text-alert"><Trash2 className="size-4" /></button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => set("tasks", [...v.tasks, { text: "", room: "" }])} className="btn btn-ghost mt-3 !py-2 !text-[12px]"><Plus className="size-4" />Aggiungi attività</button>
      </div>

      <Notice state={state} />
      <div className="sticky bottom-4 z-10 flex justify-end">
        <Submit className="btn btn-gold !px-8 !py-4 shadow-lg" pending="Salvataggio…">{v.id ? "Salva modifiche" : "Pubblica la consegna"}</Submit>
      </div>
    </form>
  );
}
