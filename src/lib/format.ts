export const TZ = "Europe/Rome";
export type Shift = "mattina" | "pomeriggio" | "notte";
export const SHIFTS: { id: Shift; label: string }[] = [
  { id: "mattina", label: "Mattina" },
  { id: "pomeriggio", label: "Pomeriggio" },
  { id: "notte", label: "Notte" },
];
export const shiftLabel = (s: string) => SHIFTS.find((x) => x.id === s)?.label ?? s;

function parts(d: Date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23",
  }).formatToParts(d).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) };
}

/** Best guess of the shift being closed right now (the user can change it). Night belongs to the day it started. */
export function guessShift(now = new Date()): { shift: Shift; date: string } {
  const { date, hour } = parts(now);
  if (hour >= 6 && hour < 14) return { shift: "mattina", date };
  if (hour >= 14 && hour < 22) return { shift: "pomeriggio", date };
  if (hour >= 22) return { shift: "notte", date };
  return { shift: "notte", date: parts(new Date(now.getTime() - 12 * 3600e3)).date };
}

export const todayRome = () => parts(new Date()).date;

const dFmt = new Intl.DateTimeFormat("it-IT", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
/** "giovedì 18 dicembre" for a YYYY-MM-DD date. */
export function longDay(d: string | Date) {
  const iso = typeof d === "string" ? d.slice(0, 10) : d.toISOString().slice(0, 10);
  return dFmt.format(new Date(iso + "T12:00:00Z"));
}

const tFmt = new Intl.DateTimeFormat("it-IT", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
const dtFmt = new Intl.DateTimeFormat("it-IT", { timeZone: TZ, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export const time = (d: Date) => tFmt.format(d);
export function when(d: Date) {
  const sameDay = parts(d).date === todayRome();
  return sameDay ? `oggi, ${time(d)}` : dtFmt.format(d);
}

export const euro = (n: number | string | null) =>
  n === null || n === "" ? "" : new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format(Number(n));

export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
