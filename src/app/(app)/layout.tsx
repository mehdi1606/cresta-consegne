import Image from "next/image";
import Link from "next/link";
import { LogOut } from "lucide-react";
import emblem from "@/assets/emblem-white.png";
import { logout } from "@/app/actions";
import { AutoRefresh, NavLinks } from "@/components/nav";
import { requireUser } from "@/lib/auth";
import { initials } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const me = await requireUser();
  return (
    <>
      <header className="sticky top-0 z-30 bg-deep text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <Image src={emblem} alt="" className="w-[30px]" priority />
            <span className="hidden font-serif text-[22px] leading-none sm:inline">Consegne</span>
          </Link>
          <NavLinks manager={me.role === "manager"} />
          <div className="ml-auto flex items-center gap-2">
            <Link href="/impostazioni" className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 hover:bg-white/10" title="Il mio account">
              <span className="grid size-8 place-items-center rounded-full bg-gold-2 text-[12px] font-medium text-deep">{initials(me.name)}</span>
              <span className="hidden max-w-[140px] truncate text-[14px] md:inline">{me.name}</span>
            </Link>
            <form action={logout}>
              <button className="grid size-9 place-items-center rounded-full hover:bg-white/10" title="Esci" aria-label="Esci"><LogOut className="size-[18px]" /></button>
            </form>
          </div>
        </div>
      </header>
      <AutoRefresh />
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 sm:pt-8">{children}</main>
    </>
  );
}
