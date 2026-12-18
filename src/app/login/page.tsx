import Image from "next/image";
import { redirect } from "next/navigation";
import emblem from "@/assets/emblem-white.png";
import { currentUser } from "@/lib/auth";
import { users } from "@/lib/data";
import { LoginForm } from "./form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Accesso" };

export default async function LoginPage() {
  let list: Awaited<ReturnType<typeof users>> = [];
  let configError = "";
  try {
    if (await currentUser()) redirect("/");
    list = await users();
  } catch (e) {
    if ((e as { digest?: string }).digest?.startsWith("NEXT_REDIRECT")) throw e;
    configError = (e as Error).message;
  }
  return (
    <main className="grid min-h-svh place-items-center bg-deep px-5 py-12 text-white">
      <div className="w-full max-w-[520px]">
        <div className="text-center">
          <Image src={emblem} alt="Hotel Cresta et Duc" className="mx-auto w-[96px]" priority />
          <p className="mt-4 font-serif text-[24px] tracking-wide">Hotel Cresta et Duc</p>
          <p className="eyebrow mt-6 !text-gold-2">Reception</p>
          <h1 className="mt-1 font-serif text-[40px] leading-tight">Consegne di turno</h1>
        </div>
        {configError ? (
          <p className="mt-8 rounded-xl bg-white/10 p-4 text-[14px]">Configurazione incompleta: {configError}</p>
        ) : (
          <LoginForm users={list.map(({ username, name }) => ({ username, name }))} />
        )}
      </div>
    </main>
  );
}
