import Link from "next/link";
import { Users } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { PasswordForm, RenameForm } from "./forms";

export const metadata = { title: "Account" };

export default async function Settings() {
  const me = await requireUser();
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="eyebrow">Account</p>
        <h1 className="mt-1 font-serif text-[38px] leading-tight">Il mio account</h1>
        <p className="mt-2 text-[14px] text-muted">{me.email}{me.role === "manager" && " · Manager"}</p>
      </div>
      <section className="card p-5 sm:p-6">
        <h2 className="font-serif text-[24px]">Nome</h2>
        <p className="mt-1 text-[14px] text-muted">È il nome che i colleghi vedono sulle consegne.</p>
        <RenameForm name={me.name} />
      </section>
      <section className="card p-5 sm:p-6">
        <h2 className="font-serif text-[24px]">Cambia password</h2>
        <PasswordForm />
        <p className="mt-4 text-[13px] text-muted">Password dimenticata? Il manager può crearne una temporanea per te.</p>
      </section>
      {me.role === "manager" && (
        <Link href="/gestione" className="card flex items-center gap-4 p-5 transition hover:border-gold sm:p-6">
          <Users className="size-6 text-gold" />
          <span>
            <span className="block font-serif text-[24px]">Gestione account</span>
            <span className="text-[14px] text-muted">Aggiungi colleghi, password temporanee, disattiva account.</span>
          </span>
        </Link>
      )}
    </div>
  );
}
