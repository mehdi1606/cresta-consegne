"use client";
import { useActionState } from "react";
import { firstPassword } from "@/app/actions";
import { Notice, Submit } from "@/components/submit";

export function FirstForm({ name }: { name: string }) {
  const [state, action] = useActionState(firstPassword, undefined);
  return (
    <form action={action} className="mt-6 space-y-4">
      <div>
        <label className="text-[13px] text-muted" htmlFor="name">Il tuo nome (visibile ai colleghi)</label>
        <input id="name" name="name" defaultValue={/^Reception \d$/.test(name) ? "" : name} placeholder={name} maxLength={40} className="input mt-1.5" />
      </div>
      <div>
        <label className="text-[13px] text-muted" htmlFor="password">Nuova password (min. 8 caratteri)</label>
        <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="input mt-1.5" />
      </div>
      <div>
        <label className="text-[13px] text-muted" htmlFor="confirm">Ripeti la password</label>
        <input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" className="input mt-1.5" />
      </div>
      <Notice state={state} />
      <Submit className="btn btn-primary w-full !py-3.5" pending="Salvataggio…">Salva e continua</Submit>
    </form>
  );
}
