export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-zinc-950 text-zinc-100">
      <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center text-xs font-medium text-amber-200">
        ComfyKlothes Demo Store — Sandbox &amp; Learning Environment (No Real Charges)
      </div>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center gap-8 px-6 py-20">
        <div className="space-y-4">
          <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
            Phase 0 · Foundation Ready
          </span>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            ComfyKlothes
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            A full-stack clothing storefront built step by step to practice
            production Next.js architecture, Neon Postgres, Upstash Redis,
            OAuth, private storage presigned downloads, sandbox checkout
            webhooks, technical SEO &amp; AI search, and client + server-side
            tracking.
          </p>
        </div>

        <section
          aria-label="Roadmap Status"
          className="grid gap-4 sm:grid-cols-2"
        >
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
            <h2 className="font-mono text-sm font-semibold text-emerald-300">
              Completed in Phase 0
            </h2>
            <ul className="mt-3 space-y-1.5 text-sm text-zinc-300">
              <li>• Next.js App Router + TypeScript + Tailwind</li>
              <li>• Cross-machine Context-as-Code (`AGENTS.md`, `docs/`)</li>
              <li>• `.env.example` &amp; `[PROD-LIMITATION]` tracking</li>
            </ul>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
            <h2 className="font-mono text-sm font-semibold text-sky-300">
              Up Next: Phase 1
            </h2>
            <ul className="mt-3 space-y-1.5 text-sm text-zinc-300">
              <li>• Neon Postgres + Drizzle ORM schema (apparel &amp; variants)</li>
              <li>• Upstash Redis rate limiting &amp; caching</li>
              <li>• `/api/health` diagnostics &amp; clothing catalog seed</li>
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}
