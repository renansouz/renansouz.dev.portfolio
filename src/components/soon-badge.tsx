/** Selo "Em breve": projeto pronto, ainda sem site publicado. */
export function SoonBadge({ label, className = "" }: { label: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-sun px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-ocean ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-ocean/70" aria-hidden />
      {label}
    </span>
  );
}
