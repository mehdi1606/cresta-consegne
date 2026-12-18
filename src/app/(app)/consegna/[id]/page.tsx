import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Trash2 } from "lucide-react";
import { deleteHandover } from "@/app/actions";
import { HandoverView } from "@/components/handover";
import { requireUser } from "@/lib/auth";
import { getHandover } from "@/lib/data";

export const metadata = { title: "Consegna" };

export default async function HandoverPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ salvata?: string }> }) {
  const me = await requireUser();
  const { id } = await params;
  const h = /^\d+$/.test(id) ? await getHandover(Number(id)) : null;
  if (!h) notFound();
  const saved = (await searchParams).salvata;
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/storico" className="inline-flex items-center gap-2 text-[14px] text-muted hover:text-ink"><ArrowLeft className="size-4" />Storico</Link>
      {saved && (
        <p className="mt-4 flex items-center gap-2 rounded-xl bg-ok/10 px-4 py-3 text-[14px] text-ok"><CheckCircle2 className="size-4" />Consegna pubblicata. I colleghi la vedono nella bacheca.</p>
      )}
      <div className="mt-4"><HandoverView h={h} me={me.id} /></div>
      {h.authorId === me.id && (
        <form action={deleteHandover} className="mt-6 text-right">
          <input type="hidden" name="id" value={h.id} />
          <button className="inline-flex items-center gap-2 text-[13px] text-muted hover:text-alert"><Trash2 className="size-4" />Elimina questa consegna</button>
        </form>
      )}
    </div>
  );
}
