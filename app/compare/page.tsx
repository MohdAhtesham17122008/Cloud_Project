'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, LoaderCircle } from 'lucide-react';

type RecordItem = { id: number; name: string; payload: Record<string, any>; created_at: string };
const money = (value: unknown) => typeof value === 'number' ? `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}` : '—';

export default function ComparePage() {
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const ids = new URLSearchParams(window.location.search).get('ids')?.split(',').filter(Boolean) ?? [];
    if (ids.length !== 2 || ids.some((id) => !/^\d+$/.test(id))) { setError('Choose exactly two saved scenarios to compare.'); setLoading(false); return; }
    Promise.all(ids.map(async (id) => { const response = await fetch(`/api/scenarios?id=${id}`, { cache: 'no-store' }); const data = await response.json(); if (!response.ok || !data.success) throw new Error(data.error || `Scenario ${id} could not be loaded.`); return data.scenario as RecordItem; }))
      .then((data) => { if (active) setRecords(data); })
      .catch((err) => { if (active) setError(err instanceof Error ? err.message : 'Comparison could not be loaded.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const rows = [
    { label: 'Users', value: (r: RecordItem) => r.payload.users?.toLocaleString?.('en-IN') ?? '—' },
    { label: 'Storage', value: (r: RecordItem) => `${r.payload.storageGb ?? '—'} GB` },
    { label: 'Monthly data out', value: (r: RecordItem) => `${r.payload.dataOutGb ?? '—'} GB` },
    { label: 'Peak traffic', value: (r: RecordItem) => `${Array.isArray(r.payload.traffic) ? Math.max(...r.payload.traffic) : '—'} req/s` },
    { label: 'Service model', value: (r: RecordItem) => r.payload.recommendation?.serviceModel ?? '—' },
    { label: 'Deployment', value: (r: RecordItem) => r.payload.recommendation?.deploymentModel ?? '—' },
    { label: 'Lowest cost model', value: (r: RecordItem) => r.payload.costComparison?.cheapestModel ?? '—' },
    { label: 'Lowest monthly cost', value: (r: RecordItem) => { const c = r.payload.costComparison; const list = [c?.onDemandIaaS,c?.reservedIaaS,c?.paas,c?.saas,c?.onPremise].filter(Boolean); return list.length ? money(Math.min(...list.map((x: any) => x.total))) : '—'; } },
    { label: 'Peak instances', value: (r: RecordItem) => r.payload.scaling?.peakInstances ?? '—' },
    { label: 'SLA breach hours', value: (r: RecordItem) => r.payload.scaling?.slaBreachHours ?? '—' },
  ];

  return <main className="min-h-screen bg-[#f6f8fc] text-[#172b4d]"><header className="border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4"><Link href="/scenarios" className="font-bold text-navy">CloudWise <span className="font-normal text-slate-400">/ Compare</span></Link><Link href="/scenarios" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold hover:bg-slate-50"><ArrowLeft size={15}/> Saved scenarios</Link></div></header><div className="mx-auto max-w-6xl px-5 py-9"><p className="text-xs font-bold uppercase tracking-[.18em] text-blue-600">Side-by-side analysis</p><h1 className="mt-2 text-3xl font-bold">Compare scenarios</h1><p className="mt-2 text-sm text-slate-600">Review workload assumptions, recommendations and cost outcomes side by side.</p>{loading ? <div className="flex items-center gap-2 py-16 text-sm text-slate-500"><LoaderCircle className="animate-spin" size={18}/> Loading comparison...</div> : error ? <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">{error}<div className="mt-3"><Link href="/scenarios" className="font-bold underline">Choose scenarios</Link></div></div> : <div className="mt-7 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm"><table className="w-full min-w-[620px] border-collapse text-sm"><thead><tr className="bg-slate-50"><th className="w-1/3 p-4 text-left text-xs uppercase tracking-wide text-slate-500">Metric</th>{records.map((r)=><th key={r.id} className="p-4 text-left"><span className="block text-base font-bold">{r.name}</span><span className="mt-1 block text-xs font-normal text-slate-500">Scenario #{r.id}</span><Link href={`/scenario/${r.id}`} className="mt-2 inline-block text-xs font-bold text-blue-700">Open details ↗</Link></th>)}</tr></thead><tbody>{rows.map((row)=><tr key={row.label} className="border-t border-slate-100"><th className="bg-slate-50/70 p-4 text-left font-semibold text-slate-600">{row.label}</th>{records.map((r)=><td key={r.id} className="p-4 font-semibold">{row.value(r)}</td>)}</tr>)}</tbody></table></div>}</div></main>;
}
