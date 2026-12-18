"use client";
import { useActionState } from "react";
import { changePassword, renameUser } from "@/app/actions";
import { Notice, Submit } from "@/components/submit";

export function RenameForm({ name }: { name: string }) {
  const [state, action] = useActionState(renameUser, undefined);
  return (
    <form action={action} className="mt-4 space-y-3">
      <div className="flex gap-2">
        <input name="name" defaultValue={name} required maxLength={40} className="input" aria-label="Nome" />
        <Submit className="btn btn-primary shrink-0">Salva</Submit>
      </div>
      <Notice state={state} />
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePassword, undefined);
  return (
    <form action={action} className="mt-4 grid gap-3 sm:grid-cols-3">
      <input name="current" type="password" required placeholder="Password attuale" autoComplete="current-password" className="input" aria-label="Password attuale" />
      <input name="password" type="password" required minLength={8} placeholder="Nuova (min. 8)" autoComplete="new-password" className="input" aria-label="Nuova password" />
      <input name="confirm" type="password" required minLength={8} placeholder="Ripeti nuova" autoComplete="new-password" className="input" aria-label="Ripeti la nuova password" />
      <div className="sm:col-span-3"><Notice state={state} /></div>
      <div className="sm:col-span-3"><Submit pending="Salvataggio…">Aggiorna password</Submit></div>
    </form>
  );
}
