import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { FirstForm } from "./form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Primo accesso" };

export default async function First() {
  const me = await currentUser();
  if (!me) redirect("/login");
  if (!me.mustChange) redirect("/");
  return (
    <main className="grid min-h-svh place-items-center px-5 py-12">
      <div className="card w-full max-w-[460px] p-8">
        <p className="eyebrow">Primo accesso</p>
        <h1 className="mt-1 font-serif text-[34px] leading-tight">Benvenuto, {me.name}</h1>
        <p className="mt-3 text-[15px] text-ink-2">Scegli una password personale. Da ora in poi solo tu potrai entrare con questo account.</p>
        <FirstForm name={me.name} />
      </div>
    </main>
  );
}
