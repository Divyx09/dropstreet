import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--ink)] text-neutral-300">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-2xl font-bold tracking-[0.2em] uppercase text-white">
              DROPSTREET
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-neutral-400">
              Architectural heavyweight streetwear engineered in small numbered batches. Cut and sewn in Tiruppur &amp; Bengaluru with zero restock policy on archive releases.
            </p>
            <p className="mt-6 font-mono text-[11px] tracking-[0.14em] uppercase text-neutral-500">
              EST. 2026 · CONCRETE ARCHIVE · EC-01
            </p>
          </div>

          <div className="md:col-span-2">
            <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-neutral-500">
              Releases
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/#drop-timer" className="transition-colors hover:text-white">
                  Drop 004 Live
                </Link>
              </li>
              <li>
                <Link href="/#lookbook" className="transition-colors hover:text-white">
                  Campaign Lookbook
                </Link>
              </li>
              <li>
                <Link href="/#catalog" className="transition-colors hover:text-white">
                  Full Catalog
                </Link>
              </li>
              <li>
                <Link href="/#waitlist" className="transition-colors hover:text-white">
                  Drop 005 Waitlist
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-neutral-500">
              Client Care
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/orders" className="transition-colors hover:text-white">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/admin" className="transition-colors hover:text-white">
                  Drop Ops Admin
                </Link>
              </li>
              <li className="text-neutral-500">Express Dispatch: 24–48h</li>
              <li className="text-neutral-500">7-Day Size Exchange</li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-neutral-500">
              Portfolio Architecture
            </p>
            <p className="mt-4 text-xs leading-relaxed text-neutral-400">
              Built on <span className="text-white">Engine A (Minimalist Editorial)</span> with Next.js App Router, Express API on Vercel Functions, and live MongoDB inventory locking.
            </p>
            <p className="mt-4 font-mono text-[10px] tracking-[0.12em] uppercase text-neutral-500">
              dropstreet.attsoftech.in
            </p>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-neutral-800 pt-6 font-mono text-[10px] tracking-[0.14em] uppercase text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 DROPSTREET ARCHIVE. ALL RIGHTS RESERVED.</span>
          <span>A PORTFOLIO STOREFRONT BY ATTSOFTECH</span>
        </div>
      </div>
    </footer>
  );
}
