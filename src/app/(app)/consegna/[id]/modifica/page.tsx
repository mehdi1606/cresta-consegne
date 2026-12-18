import { notFound, redirect } from "next/navigation";
import { HandoverForm } from "@/components/handover-form";
import { requireUser } from "@/lib/auth";
import { getHandover } from "@/lib/data";

export const metadata = { title: "Modifica consegna" };

export default async function EditHandover({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireUser();
  const { id } = await params;
  const h = /^\d+$/.test(id) ? await getHandover(Number(id)) : null;
  if (!h) notFound();
  if (h.authorId !== me.id) redirect(`/consegna/${h.id}`);
  return (
    <div className="mx-auto max-w-3xl">
      <p className="eyebrow">La tua consegna</p>
      <h1 className="mt-1 font-serif text-[38px] leading-tight">Modifica</h1>
      <div className="mt-7">
        <HandoverForm initial={{
          id: h.id, shift: h.shift, shiftDate: h.shiftDate.toISOString().slice(0, 10), urgent: h.urgent,
          arrivals: h.arrivals, departures: h.departures, guests: h.guests, issues: h.issues,
          cash: h.cash === null ? "" : String(h.cash).replace(".", ","), cashNote: h.cashNote, notes: h.notes,
          tasks: h.tasks.length ? h.tasks.map((t) => ({ id: t.id, text: t.text, room: t.room })) : [{ text: "", room: "" }],
        }} />
      </div>
    </div>
  );
}
