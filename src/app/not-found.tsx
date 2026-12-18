import Link from "next/link";
export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center px-6 text-center">
      <div>
        <p className="font-serif text-[34px]">Pagina non trovata</p>
        <Link href="/" className="btn btn-primary mt-6">Torna alla bacheca</Link>
      </div>
    </main>
  );
}
