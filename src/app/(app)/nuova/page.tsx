import { HandoverForm } from "@/components/handover-form";
import { requireUser } from "@/lib/auth";
import { guessShift } from "@/lib/format";

export const metadata = { title: "Nuova consegna" };

export default async function NewHandover() {
  const me = await requireUser();
  const g = guessShift();
  return (
    <div className="mx-auto max-w-3xl">
      <p className="eyebrow">Fine turno</p>
      <h1 className="mt-1 font-serif text-[38px] leading-tight">Nuova consegna</h1>
      <p className="mt-2 text-[15px] text-ink-2">Compila solo quello che serve. Il collega del turno successivo la vedrà appena entra.</p>
      <div className="mt-7">
        <HandoverForm draftKey={`cc-draft-${me.id}`} initial={{
          shift: g.shift, shiftDate: g.date, urgent: false, arrivals: "", departures: "", guests: "", issues: "",
          cash: "", cashNote: "", notes: "", tasks: [{ text: "", room: "" }],
        }} />
      </div>
    </div>
  );
}
