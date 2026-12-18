import Link from "next/link";
import { Search } from "lucide-react";
import { HandoverList } from "@/components/handover";
import { requireUser } from "@/lib/auth";
import { listHandovers, accounts } from "@/lib/data";
import { SHIFTS } from "@/lib/format";

export const metadata = { title: "Storico" };
const PER = 25;
type SP = { q?: string; autore?: string; turno?: string; dal?: string; al?: string; da_leggere?: string; p?: string };
const iso = (s?: string) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : undefined);

export default async function History({ searchParams }: { searchParams: Promise<SP> }) {
  const me = await requireUser();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.p) || 1);
  const f = {
    q: sp.q?.trim().slice(0, 100) || undefined, author: Number(sp.autore) || undefined,
    shift: SHIFTS.some((s) => s.id === sp.turno) ? sp.turno : undefined, from: iso(sp.dal), to: iso(sp.al), unread: sp.da_leggere === "1",
  };
  const [{ rows, total }, team] = await Promise.all([listHandovers(me.id, f, PER, (page - 1) * PER), accounts()]);
  const pages = Math.max(1, Math.ceil(total / PER));
  const link = (p: number) => `/storico?${new URLSearchParams({ ...Object.fromEntries(Object.entries(sp).filter(([, v]) => v)), p: String(p) })}`;
  const filtered = Object.values(f).some(Boolean);

  return (
    <div>
      <p className="eyebrow">Archivio</p>
      <h1 className="mt-1 font-serif text-[38px] leading-tight">Storico delle consegne</h1>

      <form className="card mt-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr_auto] lg:items-end">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <label className="text-[12px] text-muted" htmlFor="q">Cerca</label>
          <Search className="pointer-events-none absolute bottom-3.5 left-3.5 size-4 text-muted" />
          <input id="q" name="q" defaultValue={sp.q} placeholder="Camera, nome, parola…" className="input mt-1 !pl-10" />
        </div>
        <div>
          <label className="text-[12px] text-muted" htmlFor="autore">Scritta da</label>
          <select id="autore" name="autore" defaultValue={sp.autore ?? ""} className="input mt-1">
            <option value="">Tutti</option>
            {team.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[12px] text-muted" htmlFor="turno">Turno</label>
          <select id="turno" name="turno" defaultValue={sp.turno ?? ""} className="input mt-1">
            <option value="">Tutti</option>
            {SHIFTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[12px] text-muted" htmlFor="dal">Dal</label>
          <input id="dal" name="dal" type="date" defaultValue={sp.dal} className="input mt-1" />
        </div>
        <div>
          <label className="text-[12px] text-muted" htmlFor="al">Al</label>
          <input id="al" name="al" type="date" defaultValue={sp.al} className="input mt-1" />
        </div>
        <button className="btn btn-primary !py-3">Filtra</button>
        <label className="flex items-center gap-2 text-[14px] sm:col-span-2 lg:col-span-6">
          <input type="checkbox" name="da_leggere" value="1" defaultChecked={sp.da_leggere === "1"} className="size-4 accent-[#a8894b]" />Solo da leggere
          {filtered && <Link href="/storico" className="ml-auto text-[13px] text-gold hover:underline">Azzera filtri</Link>}
        </label>
      </form>

      <p className="mb-3 mt-6 text-[13px] text-muted">{total} {total === 1 ? "consegna" : "consegne"}</p>
      <HandoverList rows={rows} empty={filtered ? "Nessuna consegna corrisponde ai filtri." : "Ancora nessuna consegna."} />

      {pages > 1 && (
        <nav className="mt-6 flex items-center justify-center gap-3 text-[14px]">
          {page > 1 && <Link className="btn btn-ghost !py-2" href={link(page - 1)}>← Più recenti</Link>}
          <span className="text-muted">Pagina {page} di {pages}</span>
          {page < pages && <Link className="btn btn-ghost !py-2" href={link(page + 1)}>Più vecchie →</Link>}
        </nav>
      )}
    </div>
  );
}
