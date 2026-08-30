import { BookOpen, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

export function EditorialShell({
  eyebrow,
  title,
  introduction,
  children,
}: {
  eyebrow: string;
  title: string;
  introduction: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]" data-reader-font="source">
      <header className="sticky top-0 z-30 border-b bg-[color:var(--toolbar)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center px-5">
          <Link href="/book/1/part/1" className="flex items-center gap-2.5 text-sm">
            <span className="grid size-7 place-items-center rounded-full border border-[var(--rule)] text-[var(--primary)]"><BookOpen className="size-3.5" /></span>
            <span className="font-[family-name:var(--reader-font)] font-semibold">Ultimate Thucydides</span>
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 pb-24 pt-14 sm:px-8">
        <Link href="/book/1/part/1" className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-soft)] hover:text-[var(--primary)]"><ChevronLeft className="size-3.5" /> Return to the reader</Link>
        <div className="mt-12 max-w-3xl border-b border-[var(--rule)] pb-10">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-4 font-[family-name:var(--reader-font)] text-[clamp(2.75rem,7vw,5.6rem)] leading-[.96] font-medium tracking-[-0.045em]">{title}</h1>
          <p className="mt-6 max-w-[65ch] text-sm leading-6 text-[var(--ink-soft)]">{introduction}</p>
        </div>
        <div className="editorial-prose mt-12 max-w-3xl">{children}</div>
      </main>
    </div>
  );
}
