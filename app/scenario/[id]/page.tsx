'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Copy, LoaderCircle } from 'lucide-react';

type ScenarioRecord = { id: number; name: string; payload: Record<string, any>; created_at: string };
const money = (value: unknown) => typeof value === 'number' ? `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}` : '—';

export default function ScenarioDetailPage() {
  const params = useParams<{ id: string }>();
  const [scenario, setScenario] = useState<ScenarioRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/scenarios?id=${encodeURIComponent(params.id)}`, { cache: 'no-store' })
      .then(async (response) => { const data = await response.json(); if (!response.ok || !data.success) throw new Error(data.error || 'Scenario could not be found.'); if (active) setScenario(data.scenario); })
      .catch((err) => { if (active) setError(err instanceof Error ? err.message : 'Scenario could not be loaded.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [params.id]);

  const copyLink = async () => {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setError('Clipboard access was blocked. Copy the page URL from your browser address bar.'); }
  };

  const p = scenario?.payload ?? {};
  const recommendation = p.recommendation ?? {};
  const costs = p.costComparison ?? {};
  const scaling = p.scaling ?? {};
  const costItems = [costs.onDemandIaaS, costs.reservedIaaS, costs.paas, costs.saas, costs.onPremise].filter(Boolean);

  return <main className="min-h-screen bg-[#f6f8fc] text-[#172b4d]">
    <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4"><Link href="/scenarios" className="font-bold text-navy">CloudWise <span className="font-normal text-slate-400">/ Scenario details</span></Link><Link href="/scenarios" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold hover:bg-slate-50"><ArrowLeft size={15}/> All scenarios</Link></div></header>
    <div className="mx-auto max-w-6xl px-5 py-9">
      {loading ? <div className="flex items-center gap-2 py-16 text-sm text-slate-500"><LoaderCircle className="animate-spin" size={18}/> Loading scenario...</div> : error ? <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}<div className="mt-4"><Link href="/scenarios" className="font-bold underline">Back to saved scenarios</Link></div></div> : scenario && <>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-blue-600">Saved workload · ID #{scenario.id}</p><h1 className="mt-2 text-3xl font-bold tracking-tight">{scenario.name}</h1><p className="mt-2 text-sm text-slate-500">Saved {new Date(scenario.created_at).toLocaleString()}</p></div><button onClick={copyLink} className="inline-flex w-fit items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700">{copied ? <Check size={16}/> : <Copy size={16}/>} {copied ? 'Link copied' : 'Copy share link'}</button></div>
        <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[['Expected users', p.users?.toLocaleString?.('en-IN') ?? '—'],['Storage', `${p.storageGb ?? '—'} GB`],['Monthly data out', `${p.dataOutGb ?? '—'} GB`],['Peak traffic', `${Array.isArray(p.traffic) ? Math.max(...p.traffic) : '—'} req/s`]].map(([label,value])=><div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold">{value}</p></div>)}</section>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="font-bold">Cloud recommendation</h2><div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-blue-50 p-4"><p className="text-xs font-bold uppercase text-blue-700">Service model</p><p className="mt-1 text-xl font-bold text-blue-950">{recommendation.serviceModel ?? '—'}</p><p className="mt-2 text-xs leading-5 text-blue-900">{recommendation.serviceReason ?? 'No recommendation details saved.'}</p></div><div className="rounded-xl bg-emerald-50 p-4"><p className="text-xs font-bold uppercase text-emerald-700">Deployment</p><p className="mt-1 text-xl font-bold text-emerald-950">{recommendation.deploymentModel ?? '—'}</p><p className="mt-2 text-xs leading-5 text-emerald-900">{recommendation.deploymentReason ?? 'No deployment details saved.'}</p></div></div>{Array.isArray(recommendation.considerations) && <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-600">{recommendation.considerations.map((item: string, index: number)=><li key={index}>{item}</li>)}</ul>}</section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="font-bold">Autoscaling summary</h2><div className="mt-4 grid grid-cols-2 gap-3">{[['Peak instances', scaling.peakInstances],['SLA breach hours', scaling.slaBreachHours],['Over-provisioning waste', `${scaling.overProvisioningWastePercent ?? '—'}%`],['Estimated monthly saving', money(scaling.moneySaved)]].map(([label,value])=><div key={String(label)} className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-lg font-bold">{value ?? '—'}</p></div>)}</div></section>
        </div>
        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="font-bold">Monthly cost comparison</h2>{costItems.length ? <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{costItems.map((item: any)=><div key={item.model} className={`rounded-xl border p-4 ${item.model === costs.cheapestModel ? 'border-emerald-300 bg-emerald-50/60' : 'border-slate-200'}`}><p className="text-sm font-bold">{item.model}</p><p className="mt-2 text-xl font-bold">{money(item.total)}</p><p className="mt-2 text-xs text-slate-500">Compute {money(item.compute)} · Storage {money(item.storage)} · Data out {money(item.dataTransfer)}</p></div>)}</div> : <p className="mt-3 text-sm text-slate-500">Cost details are not available in this saved record.</p>}</section>
        <div className="mt-5 flex flex-wrap gap-3"><Link href="/dashboard" className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700">Create another scenario</Link><Link href="/scenarios" className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold hover:bg-slate-50">Back to library</Link></div>
      </>}
    </div>
  </main>;
}
