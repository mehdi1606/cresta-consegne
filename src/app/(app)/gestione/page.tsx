import { requireManager } from "@/lib/auth";
import { accounts } from "@/lib/data";
import { AccountRow, NewAccount } from "./forms";

export const metadata = { title: "Gestione account" };

export default async function Manage() {
  const me = await requireManager();
  const list = await accounts();
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <p className="eyebrow">Manager</p>
        <h1 className="mt-1 font-serif text-[38px] leading-tight">Gestione account</h1>
        <p className="mt-2 text-[15px] text-ink-2">Ogni nuovo account riceve una password temporanea: al primo accesso la persona sceglie la sua.</p>
      </div>
      <section className="card divide-y divide-line">
        {list.map((u) => <AccountRow key={u.id} u={u} self={u.id === me.id} />)}
      </section>
      <section className="card p-5 sm:p-6">
        <h2 className="font-serif text-[24px]">Aggiungi un account</h2>
        <NewAccount />
      </section>
    </div>
  );
}
