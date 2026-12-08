import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-[80svh] place-items-center px-6 text-center">
      <div>
        <div className="font-display text-[clamp(6rem,20vw,14rem)] font-extrabold leading-none tracking-[-0.06em]">404</div>
        <p className="mt-2 text-lg text-muted">Essa página não existe.</p>
        <Link href="/" className="mt-8 inline-block rounded-2xl bg-ocean px-5 py-3 font-semibold text-sand">
          Voltar ao início
        </Link>
      </div>
    </main>
  );
}
