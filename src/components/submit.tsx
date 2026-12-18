"use client";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";

export function Submit({ children, className = "btn btn-primary", pending: label }: { children: React.ReactNode; className?: string; pending?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? <><Loader2 className="size-4 animate-spin" />{label ?? children}</> : children}
    </button>
  );
}

export function Notice({ state }: { state?: { error?: string; ok?: string } }) {
  if (!state?.error && !state?.ok) return null;
  return (
    <p role={state.error ? "alert" : "status"}
      className={`rounded-xl px-4 py-3 text-[14px] ${state.error ? "bg-alert/10 text-alert" : "bg-ok/10 text-ok"}`}>
      {state.error ?? state.ok}
    </p>
  );
}
