"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { History, LayoutDashboard, PenLine, Users } from "lucide-react";

const links = [
  { href: "/", label: "Bacheca", icon: LayoutDashboard },
  { href: "/nuova", label: "Nuova consegna", icon: PenLine },
  { href: "/storico", label: "Storico", icon: History },
];

export function NavLinks({ manager = false }: { manager?: boolean }) {
  const path = usePathname();
  const all = manager ? [...links, { href: "/gestione", label: "Account", icon: Users }] : links;
  return (
    <nav className="flex min-w-0 gap-0.5 overflow-x-auto lg:gap-1">
      {all.map(({ href, label, icon: I }) => {
        const on = href === "/" ? path === "/" : path.startsWith(href);
        return (
          <Link key={href} href={href}
            title={label} aria-label={label} className={`flex shrink-0 items-center gap-2 rounded-full px-2.5 py-2 lg:px-3.5 text-[14px] transition ${on ? "bg-white/14 text-white" : "text-white/70 hover:text-white"}`}>
            <I className="size-4" /><span className="hidden lg:inline">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

/** Keeps the board fresh while it stays open on the reception PC. */
export function AutoRefresh({ every = 30 }: { every?: number }) {
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
    if (path.startsWith("/nuova") || path.endsWith("/modifica")) return; // never while someone is typing
    const t = setInterval(() => { if (document.visibilityState === "visible") router.refresh(); }, every * 1000);
    const onFocus = () => router.refresh();
    window.addEventListener("focus", onFocus);
    return () => { clearInterval(t); window.removeEventListener("focus", onFocus); };
  }, [router, path, every]);
  return null;
}
