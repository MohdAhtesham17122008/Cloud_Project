'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, GitCompareArrows, LoaderCircle, Search, Server, Trash2 } from 'lucide-react';

type Scenario = { id: number; name: string; created_at: string };

export default function ScenariosPage() {
  const [items, setItems] = useState<Scenario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<number[]>([]);

  useEffect(() => {
    let active = true;
    fetch('/api/scenarios', { cache: 'no-store' })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.error || 'Could not load saved scenarios.');
        if (active) setItems(Array.isArray(data.scenarios) ? data.scenarios : []);
      })
      .catch((err) => { if (active) setError(err instanceof Error ? err.message : 'Could not load saved scenarios.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => items.filter((item) => item.name.toLowerCase().includes(query.trim().toLowerCase())), [items, query]);
  const toggle = (id: number) => setSelected((current) => current.includes(id) ? current.filter((value) => value !== id) : current.length < 2 ? [...current, id] : current);

  return (
    <main className="min-h-screen bg-[#f6f8fc] text-[#172b4d]">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/dashboard" className="font-bold text-navy">CloudWise <span className="font-normal text-slate-400">/ Saved scenarios</span></Link>
          <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold hover:bg-slate-50"><ArrowLeft size={15}/> Workload planner</Link>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-9">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div><p className="text-xs font-bold uppercase tracking-[.18em] text-blue-600">Scenario library</p><h1 className="mt-2 text-3xl font-bold tracking-tight">Saved scenarios</h1><p className="mt-2 text-sm text-slate-600">Review workload plans saved to your CloudWise database.</p></div>
          <Link href="/dashboard" className="inline-flex w-fit items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-blue-700"><Server size={16}/> Create scenario</Link>
        </div>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1"><Search size={17} className="absolute left-3 top-3 text-slate-400"/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search scenarios by name..." className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"/></label>
          <button disabled={selected.length !== 2} onClick={() => { window.location.href = `/compare?ids=${selected.join(',')}`; }} className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"><GitCompareArrows size={16}/> Compare selected ({selected.length}/2)</button>
        </div>
        {loading ? <div className="flex items-center gap-2 py-16 text-sm text-slate-500"><LoaderCircle className="animate-spin" size={18}/> Loading scenarios...</div> : error ? <div className="mt-7 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div> : filtered.length === 0 ? <div className="mt-7 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-blue-600"><Server size={22}/></div><h2 className="mt-4 font-bold">{query ? 'No matching scenarios' : 'No saved scenarios yet'}</h2><p className="mt-2 text-sm text-slate-500">{query ? 'Try another search term.' : 'Create a workload plan and use Save Scenario to store it here.'}</p><Link href="/dashboard" className="mt-5 inline-flex rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700">Open workload planner</Link></div> : <div className="mt-6 grid gap-4 md:grid-cols-2">
          {filtered.map((item) => <article key={item.id} className={`rounded-2xl border bg-white p-5 shadow-sm transition ${selected.includes(item.id) ? 'border-blue-400 ring-2 ring-blue-100' : 'border-slate-200'}`}>
            <div className="flex items-start justify-between gap-3"><label className="flex items-center gap-2 text-xs font-semibold text-slate-500"><input type="checkbox" checked={selected.includes(item.id)} onChange={() => toggle(item.id)} disabled={!selected.includes(item.id) && selected.length === 2} className="h-4 w-4 accent-blue-600"/> Select to compare</label><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">ID #{item.id}</span></div>
            <h2 className="mt-4 text-lg font-bold">{item.name}</h2><p className="mt-1 text-xs text-slate-500">Saved {new Date(item.created_at).toLocaleString()}</p>
            <Link href={`/scenario/${item.id}`} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-blue-800">View scenario <ArrowUpRight size={16}/></Link>
          </article>)}
        </div>}
      </div>
    </main>
  );
}
