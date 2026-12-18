"use client";
import { useActionState, useState } from "react";
import { KeyRound, Pencil, Power } from "lucide-react";
import { createAccount, resetPassword, setActive, updateAccount, type State } from "@/app/actions";
import { Notice, Submit } from "@/components/submit";
import type { Account } from "@/lib/data";
import { initials } from "@/lib/format";

function Secret({ state, name }: { state: State; name: string }) {
  if (!state?.secret) return null;
  return (
    <div className="mt-3 rounded-xl bg-gold-3/50 px-4 py-3 text-[14px]">
      Password temporanea per {name}: <code className="rounded bg-white px-2 py-0.5 font-mono text-[16px] tracking-wider">{state.secret}</code>
      <span className="mt-1 block text-[13px] text-ink-2">Comunicala alla persona: non verrà più mostrata. Al primo accesso dovrà sceglierne una nuova.</span>
    </div>
  );
}

function Fields({ u }: { u?: Account }) {
  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_1.4fr_auto]">
      <input name="name" defaultValue={u?.name} required maxLength={40} placeholder="Nome" aria-label="Nome" className="input" />
      <input name="email" type="email" defaultValue={u?.email} required maxLength={120} placeholder="Email" aria-label="Email" className="input" />
      <select name="role" defaultValue={u?.role ?? "reception"} aria-label="Ruolo" className="input">
        <option value="reception">Reception</option>
        <option value="manager">Manager</option>
      </select>
    </div>
  );
}

export function NewAccount() {
  const [state, action] = useActionState(createAccount, undefined);
  const [key, setKey] = useState(0);
  return (
    <>
      <form key={key} action={action} className="mt-4 space-y-3">
        <Fields />
        {state?.error && <Notice state={state} />}
        <Submit pending="Creazione…">Crea account</Submit>
      </form>
      {state?.secret && (
        <div>
          <p className="mt-4 text-[14px] text-ok">{state.ok}</p>
          <Secret state={state} name="il nuovo account" />
          <button onClick={() => setKey((k) => k + 1)} className="mt-2 text-[13px] text-muted underline">Svuota il modulo</button>
        </div>
      )}
    </>
  );
}

export function AccountRow({ u, self }: { u: Account; self: boolean }) {
  const [reset, resetAction] = useActionState(resetPassword, undefined);
  const [upd, updAction] = useActionState(updateAccount, undefined);
  const [mode, setMode] = useState<"" | "edit" | "reset">("");
  return (
    <div className={`p-5 ${u.active ? "" : "opacity-60"}`}>
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-deep text-[13px] font-medium text-white">{initials(u.name)}</span>
        <div className="min-w-0">
          <p className="text-[16px]">
            {u.name}
            {u.role === "manager" && <span className="ml-2 rounded-full bg-deep px-2 py-0.5 text-[11px] uppercase tracking-wider text-white">Manager</span>}
            {self && <span className="ml-2 text-[13px] text-muted">(tu)</span>}
          </p>
          <p className="truncate text-[13px] text-muted">{u.email}</p>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {!u.active ? <span className="rounded-full bg-line px-2.5 py-0.5 text-[12px]">disattivato</span>
            : u.mustChange && <span className="rounded-full bg-gold-3/70 px-2.5 py-0.5 text-[12px]">in attesa del primo accesso</span>}
          <button onClick={() => setMode(mode === "edit" ? "" : "edit")} className="btn btn-ghost !px-3 !py-1.5 !text-[12px]"><Pencil className="size-3.5" />Modifica</button>
          {!self && u.active && (
            <button onClick={() => setMode(mode === "reset" ? "" : "reset")} className="btn btn-ghost !px-3 !py-1.5 !text-[12px]"><KeyRound className="size-3.5" />Password temporanea</button>
          )}
          {!self && (
            <form action={setActive}>
              <input type="hidden" name="id" value={u.id} />
              <input type="hidden" name="active" value={u.active ? "0" : "1"} />
              <Submit className="btn btn-ghost !px-3 !py-1.5 !text-[12px]"><Power className="size-3.5" />{u.active ? "Disattiva" : "Riattiva"}</Submit>
            </form>
          )}
        </div>
      </div>
      {mode === "edit" && (
        <form action={updAction} className="mt-4 space-y-3">
          <input type="hidden" name="id" value={u.id} />
          <Fields u={u} />
          <Notice state={upd} />
          <Submit pending="Salvataggio…">Salva</Submit>
        </form>
      )}
      {mode === "reset" && !reset?.secret && (
        <form action={resetAction} className="mt-4 flex flex-wrap items-center gap-3">
          <input type="hidden" name="id" value={u.id} />
          <span className="text-[14px] text-ink-2">Creare una nuova password temporanea per {u.name}? Quella attuale smetterà di funzionare.</span>
          <Submit className="btn btn-gold !px-3.5 !py-1.5 !text-[12px]">Crea</Submit>
          <button type="button" onClick={() => setMode("")} className="text-[13px] text-muted underline">Annulla</button>
        </form>
      )}
      {mode === "reset" && reset?.error && <div className="mt-3"><Notice state={reset} /></div>}
      {mode === "reset" && <Secret state={reset} name={u.name} />}
    </div>
  );
}
