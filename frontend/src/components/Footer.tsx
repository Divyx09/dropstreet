import Link from "next/link";

export function Footer() {
  return (
    <footer className="w-full bg-[var(--ink)] text-neutral-300">
      {/* Razor-thin vermilion horizon rule */}
      <div className="h-[2px] w-full bg-[var(--signal)]" />

      <div className="mx-auto max-w-[1440px] sm:border-x sm:border-neutral-800">
        {/* Museum-grade colophon metadata strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-800 px-4 py-3 font-mono text-[10px] tracking-[0.18em] uppercase text-neutral-500 sm:px-6">
          <span className="flex items-center gap-2 text-neutral-300">
            <span className="inline-block h-1.5 w-1.5 bg-[var(--signal)]" />
            COLOPHON · CONCRETE ARCHIVE · EC-01
          </span>
          <span className="tabular-nums">12.9716° N, 77.5946° E · IST</span>
        </div>

        {/* Structural 12-col footer grid */}
        <div className="grid divide-y divide-neutral-800 border-b border-neutral-800 md:grid-cols-12 md:divide-x md:divide-y-0">
          <div className="px-4 py-12 sm:px-6 md:col-span-5">
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-neutral-500">
              [A] Archive Manifesto
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-neutral-300">
              Architectural heavyweight streetwear engineered in small numbered batches. Cut and sewn in Tiruppur &amp; Bengaluru with a strict zero-restock policy on archive releases.
            </p>
            <div className="mt-8 inline-grid grid-cols-2 divide-x divide-neutral-800 border border-neutral-800 font-mono text-[10px] tracking-[0.14em] uppercase">
              <div className="px-3.5 py-2.5">
                <span className="block text-neutral-500">Founded</span>
                <span className="mt-0.5 block font-semibold text-white tabular-nums">2026</span>
              </div>
              <div className="px-3.5 py-2.5">
                <span className="block text-neutral-500">Standard</span>
                <span className="mt-0.5 block font-semibold text-white tabular-nums">520 GSM</span>
              </div>
            </div>
          </div>

          <div className="px-4 py-12 sm:px-6 md:col-span-2">
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-neutral-500">
              [B] Releases
            </p>
            <ul className="mt-5 space-y-3 font-mono text-[11px] uppercase tracking-[0.1em]">
              <li>
                <Link
                  href="/#drop-timer"
                  className="inline-flex items-center gap-2 text-neutral-300 transition-colors hover:text-[var(--signal)]"
                >
                  <span className="text-neutral-600">01</span>
                  Drop 004 Live
                </Link>
              </li>
              <li>
                <Link
                  href="/#lookbook"
                  className="inline-flex items-center gap-2 text-neutral-300 transition-colors hover:text-[var(--signal)]"
                >
                  <span className="text-neutral-600">02</span>
                  Lookbook
                </Link>
              </li>
              <li>
                <Link
                  href="/#catalog"
                  className="inline-flex items-center gap-2 text-neutral-300 transition-colors hover:text-[var(--signal)]"
                >
                  <span className="text-neutral-600">03</span>
                  Full Catalog
                </Link>
              </li>
              <li>
                <Link
                  href="/#waitlist"
                  className="inline-flex items-center gap-2 text-neutral-300 transition-colors hover:text-[var(--signal)]"
                >
                  <span className="text-neutral-600">04</span>
                  Drop 005 List
                </Link>
              </li>
            </ul>
          </div>

          <div className="px-4 py-12 sm:px-6 md:col-span-2">
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-neutral-500">
              [C] Client Care
            </p>
            <ul className="mt-5 space-y-3 font-mono text-[11px] uppercase tracking-[0.1em]">
              <li>
                <Link
                  href="/orders"
                  className="text-neutral-300 transition-colors hover:text-[var(--signal)]"
                >
                  Track Order
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="text-neutral-300 transition-colors hover:text-[var(--signal)]"
                >
                  Drop Ops Admin
                </Link>
              </li>
              <li className="text-neutral-500">Dispatch: 24–48H</li>
              <li className="text-neutral-500">7-Day Exchange</li>
            </ul>
          </div>

          <div className="px-4 py-12 sm:px-6 md:col-span-3">
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-neutral-500">
              [D] Architecture
            </p>
            <p className="mt-5 text-xs leading-relaxed text-neutral-400">
              Built on <span className="text-white">Engine A (Minimalist Editorial)</span> with Next.js App Router, Express API on Vercel Functions, and live MongoDB inventory locking.
            </p>
            <div className="mt-6 border border-neutral-800 bg-neutral-950/60 px-3 py-2 font-mono text-[10px] tracking-[0.14em] uppercase text-neutral-300">
              dropstreet.attsoftech.in
            </div>
          </div>
        </div>

        {/* Monumental compressed masthead */}
        <div className="overflow-hidden border-b border-neutral-800 px-4 py-8 sm:px-6 sm:py-10">
          <p className="select-none font-display text-[clamp(3.2rem,11.2vw,10rem)] font-bold leading-[0.82] tracking-[-0.05em] uppercase text-white">
            DROPSTREET
          </p>
        </div>

        {/* Final legal hairline strip */}
        <div className="flex flex-col gap-3 px-4 py-5 font-mono text-[10px] tracking-[0.16em] uppercase text-neutral-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>© 2026 DROPSTREET ARCHIVE. ALL RIGHTS RESERVED.</span>
          <span className="text-neutral-400">A PORTFOLIO STOREFRONT BY ATTSOFTECH</span>
        </div>
      </div>
    </footer>
  );
}
