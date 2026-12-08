/** Skeleton enquanto a página de projetos carrega. */
export default function Loading() {
  return (
    <main className="px-5 pb-28 pt-36 sm:px-8" aria-busy>
      <div className="mx-auto max-w-[1400px]">
        <div className="skeleton h-[clamp(3rem,9vw,8rem)] w-2/3 rounded-3xl" />
        <div className="skeleton mt-6 h-5 w-80 rounded-full" />
        <div className="mt-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i}>
              <div className="skeleton aspect-[4/3] rounded-[22px]" />
              <div className="skeleton mt-4 h-5 w-40 rounded-full" />
              <div className="skeleton mt-2 h-4 w-28 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
