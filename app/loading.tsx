export default function Loading() {
  return (
    <main className="min-h-screen bg-[#fbfaf6]">
      <div className="h-16 animate-pulse bg-emerald-950" />
      <section className="flex min-h-[680px] items-center bg-emerald-900/90 px-5 pt-16">
        <div className="mx-auto w-full max-w-7xl space-y-5">
          <div className="h-10 w-48 animate-pulse rounded-full bg-white/20" />
          <div className="h-16 max-w-2xl animate-pulse rounded-2xl bg-white/20" />
          <div className="h-16 max-w-xl animate-pulse rounded-2xl bg-white/15" />
          <div className="h-12 w-40 animate-pulse rounded-full bg-amber-200/40" />
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="mx-auto h-8 w-64 animate-pulse rounded-lg bg-emerald-100" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="h-44 animate-pulse rounded-3xl bg-stone-200" />
          ))}
        </div>
      </section>
      <p className="sr-only">পৃষ্ঠা লোড হচ্ছে</p>
    </main>
  );
}
