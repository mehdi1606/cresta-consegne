"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { login } from "@/app/actions";
import { Submit } from "@/components/submit";
import { initials } from "@/lib/format";

export function LoginForm({ users }: { users: { username: string; name: string }[] }) {
  const [state, action] = useActionState(login, undefined);
  const [sel, setSel] = useState<string>("");
  const pw = useRef<HTMLInputElement>(null);
  useEffect(() => { setSel(localStorage.getItem("cc-last-user") ?? ""); }, []);
  useEffect(() => { if (sel) pw.current?.focus(); }, [sel]);
  return (
    <form action={action} onSubmit={() => localStorage.setItem("cc-last-user", sel)} className="mt-10">
      <p className="text-center text-[14px] text-white/70">Chi sei?</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {users.map((u) => (
          <label key={u.username}
            className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3.5 transition ${sel === u.username ? "border-gold-2 bg-white/12" : "border-white/15 hover:border-white/35"}`}>
            <input type="radio" name="username" value={u.username} checked={sel === u.username} onChange={() => setSel(u.username)} className="sr-only" />
            <span className={`grid size-10 shrink-0 place-items-center rounded-full text-[14px] font-medium ${sel === u.username ? "bg-gold-2 text-deep" : "bg-white/10"}`}>{initials(u.name)}</span>
            <span className="truncate text-[16px]">{u.name}</span>
          </label>
        ))}
      </div>
      <label htmlFor="password" className="mt-7 block text-[13px] text-white/70">Password</label>
      <input ref={pw} id="password" name="password" type="password" required autoComplete="current-password"
        className="input mt-2 !border-white/20 !bg-white/10 !text-white" />
      {state?.error && <p role="alert" className="mt-3 text-[14px] text-[#f2b8a8]">{state.error}</p>}
      <Submit className="btn btn-gold mt-6 w-full !py-3.5" pending="Accesso…">Entra</Submit>
    </form>
  );
}
