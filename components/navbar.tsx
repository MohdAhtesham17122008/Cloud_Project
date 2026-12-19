import Link from 'next/link';
import { Cloud } from 'lucide-react';

export function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label="CloudWise home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white"><Cloud size={21} /></span>
          <span className="text-lg font-bold tracking-tight text-navy">CloudWise</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium text-slate-600">
          <a href="#how-it-works" className="hidden transition hover:text-blue-600 sm:block">How it works</a>
          <a href="#about" className="hidden transition hover:text-blue-600 sm:block">About</a>
          <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">Hackathon 2026</span>
        </nav>
      </div>
    </header>
  );
}
