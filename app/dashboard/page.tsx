'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Activity, Cloud, Database, Gauge, Layers3, Save, ShieldCheck, Users } from 'lucide-react';
import { CLOUD_CONFIG } from '@/config/cloud';
import { getRecommendation } from '@/lib/recommendation';
import { calculateCosts } from '@/lib/cost';
import { simulateAutoScaling } from '@/lib/autoscaling';
type Template = 'custom' | 'college' | 'food';
const templates: Record<Exclude<Template, 'custom'>, { users: number; storage: number; dataOut: number; traffic: number[] }> = {
  college: { users:   800, storage: 120, dataOut: 350, traffic: [18,14,12,10,13,22,38,58,72,83,76,64,58,68,88,96,82,70,61,54,45,35,27,20] },
  food: { users: 1200, storage: 80, dataOut: 500, traffic: [12,9,7,6,8,15,28,42,55,62,58,51,48,57,75,92,100,88,70,54,42,31,23,16] },
};
const defaultTraffic = templates.college.traffic;

export default function DashboardPage() {
  const [template, setTemplate] = useState<Template>('college');
  const [name, setName] = useState('College ERP');
  const [users, setUsers] = useState(800);
  const [storage, setStorage] = useState(120);
  const [dataOut, setDataOut] = useState(350);
  const [osControl, setOsControl] = useState(false);
  const [campusData, setCampusData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [traffic, setTraffic] = useState(defaultTraffic);
const recommendation = useMemo(
  () =>
    getRecommendation({
      users,
      storageGb: storage,
      dataOutGb: dataOut,
      traffic,
      osControl,
      campusData,
      template,
    }),
  [users, storage, dataOut, traffic, osControl, campusData, template]
);
  const costComparison = useMemo(
    () => calculateCosts({ users, storageGb: storage, dataOutGb: dataOut, traffic }),
    [users, storage, dataOut, traffic]
  );
  const costRows = [
    costComparison.onDemandIaaS,
    costComparison.reservedIaaS,
    costComparison.paas,
    costComparison.saas,
    costComparison.onPremise,
  ];
  const scaling = useMemo(
    () => simulateAutoScaling(traffic),
    [traffic]
  );
  const formatINR = (amount: number) =>
    `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

  const peak = Math.max(...traffic);
  const peakInstances = Math.max(CLOUD_CONFIG.minimumInstances, Math.ceil(peak / (CLOUD_CONFIG.rates.vmLarge.capacityRps * CLOUD_CONFIG.targetUtilisation)));
  const totalRequests = traffic.reduce((sum, value) => sum + value, 0);
  const applyTemplate = (value: Template) => {
    setTemplate(value);
    if (value !== 'custom') {
      const item = templates[value];
      setUsers(item.users); setStorage(item.storage); setDataOut(item.dataOut); setTraffic(item.traffic);
      setName(value === 'college' ? 'College ERP' : 'Food Delivery');
    } else {
      setName('My workload');
    }
  };
  const hours = useMemo(() => traffic.map((rps, hour) => ({ hour: `${String(hour).padStart(2, '0')}:00`, rps })), [traffic]);

  const saveScenario = async () => {
    setSaving(true);
    setSaveMessage('');

    try {
      const payload = {
        name,
        users,
        traffic,
        storageGb: storage,
        dataOutGb: dataOut,
        osControl,
        campusData,
        recommendation,
        costComparison,
        scaling,
      };

      const response = await fetch('/api/scenarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim() || 'Untitled Scenario',
          payload,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Scenario save failed.');
      }

      setSaveMessage(`Scenario saved successfully! ID: ${result.scenario.id}`);
    } catch (error) {
      console.error('Save scenario error:', error);
      setSaveMessage(
        error instanceof Error ? error.message : 'Something went wrong.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f6f8fc] text-[#172b4d]">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-2 font-bold"><span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-white"><Cloud size={21}/></span><span className="text-lg">CloudWise</span></Link>
          <div className="flex items-center gap-2 text-sm"><Link href="/scenarios" className="inline-flex items-center rounded-lg px-3 py-2 font-semibold text-slate-600 transition hover:bg-blue-50 hover:text-blue-700">Saved scenarios</Link><span className="hidden text-slate-500 sm:inline">Workload planner</span><Link href="/" className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 font-semibold hover:bg-slate-50"><ArrowLeft size={15}/> Home</Link></div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 lg:py-10">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><p className="text-xs font-bold uppercase tracking-[.18em] text-blue-600">Cloud planning workspace / Step 01</p><h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Define your workload</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Enter your application's expected usage. CloudWise will use these inputs for its service recommendation, cost estimate and scaling simulation.</p></div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700"><ShieldCheck size={15}/> Simulated pricing · No real charges</span>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.45fr_.75fr]">
          <section className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600"><Layers3 size={20}/></span><div><h2 className="font-bold">Workload details</h2><p className="text-xs text-slate-500">Start with a template or enter your own values.</p></div></div>
              <label className="mb-2 block text-sm font-semibold">Workload template</label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {[['college','College ERP','800 student users'],['food','Food delivery','1,200 users'],['custom','Custom workload','Enter your values']].map(([value,label,sub]) => <button key={value} onClick={() => applyTemplate(value as Template)} className={`rounded-xl border p-3 text-left transition ${template===value?'border-blue-500 bg-blue-50 ring-1 ring-blue-500':'border-slate-200 hover:border-blue-200 hover:bg-slate-50'}`}><span className="block text-sm font-bold">{label}</span><span className="mt-1 block text-xs text-slate-500">{sub}</span></button>)}
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div><label className="mb-1.5 block text-sm font-semibold">Workload name</label><input value={name} onChange={e=>setName(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" placeholder="e.g. College ERP"/></div>
                <div><label className="mb-1.5 block text-sm font-semibold">Expected users</label><div className="relative"><Users size={16} className="absolute left-3 top-3 text-slate-400"/><input type="number" min="1" value={users} onChange={e=>setUsers(Math.max(1,Number(e.target.value)))} className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"/></div></div>
                <div><label className="mb-1.5 block text-sm font-semibold">Storage required (GB)</label><div className="relative"><Database size={16} className="absolute left-3 top-3 text-slate-400"/><input type="number" min="0" value={storage} onChange={e=>setStorage(Math.max(0,Number(e.target.value)))} className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"/></div></div>
                <div><label className="mb-1.5 block text-sm font-semibold">Monthly data-out (GB)</label><div className="relative"><Activity size={16} className="absolute left-3 top-3 text-slate-400"/><input type="number" min="0" value={dataOut} onChange={e=>setDataOut(Math.max(0,Number(e.target.value)))} className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"/></div></div>
              </div>
              <div className="mt-5 space-y-3 rounded-xl bg-slate-50 p-4">
                <label className="flex cursor-pointer items-start gap-3 text-sm"><input type="checkbox" checked={osControl} onChange={e=>setOsControl(e.target.checked)} className="mt-0.5 h-4 w-4 accent-blue-600"/><span><b>OS-level control required</b><span className="mt-0.5 block text-xs text-slate-500">The workload needs direct control over the operating system.</span></span></label>
                <label className="flex cursor-pointer items-start gap-3 text-sm"><input type="checkbox" checked={campusData} onChange={e=>setCampusData(e.target.checked)} className="mt-0.5 h-4 w-4 accent-blue-600"/><span><b>Data must stay on campus</b><span className="mt-0.5 block text-xs text-slate-500">Some or all data must remain within campus infrastructure.</span></span></label>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold">24-hour traffic curve</h2><p className="mt-1 text-xs text-slate-500">Requests per second for each hour. Adjust the values to match your workload.</p></div><button onClick={()=>setTraffic(defaultTraffic)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">Reset curve</button></div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><div className="rounded-xl bg-blue-50 p-3"><p className="text-xs text-blue-700">Peak traffic</p><p className="mt-1 text-xl font-bold">{peak} <span className="text-xs font-medium">req/s</span></p></div><div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Peak VM Large</p><p className="mt-1 text-xl font-bold">{peakInstances} <span className="text-xs font-medium">instances</span></p></div><div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Hours defined</p><p className="mt-1 text-xl font-bold">24</p></div><div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Target utilisation</p><p className="mt-1 text-xl font-bold">70%</p></div></div>
              <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-3 lg:grid-cols-4">
                {hours.map((item,index)=><label key={item.hour} className="flex items-center gap-2 text-xs"><span className="w-11 shrink-0 font-medium text-slate-500">{item.hour}</span><input aria-label={`Requests per second at ${item.hour}`} type="number" min="0" max="100000" value={traffic[index]} onChange={e=>setTraffic(old=>old.map((v,i)=>i===index?Math.max(0,Math.min(100000,Number(e.target.value))):v))} className="min-w-0 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm outline-none focus:border-blue-500"/></label>)}
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-500">
                  Traffic values are editable. Minimum one instance is always maintained.
                </p>
                <button
                  onClick={saveScenario}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save size={16} />
                  {saving ? 'Saving...' : 'Save Scenario'}
                </button>
              </div>
              {saveMessage && (
                <p
                  className={`mt-3 text-sm font-medium ${
                    saveMessage.includes('successfully')
                      ? 'text-emerald-600'
                      : 'text-red-600'
                  }`}
                >
                  {saveMessage}
                </p>
              )}
            </div>
          </section>

          <aside className="space-y-5">
            <div className="rounded-2xl bg-[#102b55] p-5 text-white shadow-lg"><div className="flex items-center gap-2 text-blue-200"><Gauge size={17}/><span className="text-xs font-bold uppercase tracking-wider">Workload snapshot</span></div><h2 className="mt-4 text-xl font-bold">{name || 'Untitled workload'}</h2><p className="mt-1 text-sm text-blue-100/75">Live summary of your current inputs.</p><div className="mt-5 grid grid-cols-2 gap-3">{[['Users',users.toLocaleString('en-IN')],['Storage',`${storage} GB`],['Data out',`${dataOut} GB`],['Peak',`${peak} req/s`]].map(([label,value])=><div key={label} className="rounded-xl bg-white/10 p-3"><p className="text-xs text-blue-100/70">{label}</p><p className="mt-1 text-lg font-bold">{value}</p></div>)}</div><div className="mt-4 border-t border-white/15 pt-4 text-xs text-blue-100/80"><p>OS control: <b className="text-white">{osControl?'Required':'Not required'}</b></p><p className="mt-2">Campus data: <b className="text-white">{campusData?'Required':'Not required'}</b></p></div></div>
            <div className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-600"><Cloud size={18}/></span>
                <div>
                  <h3 className="font-bold">Cloud recommendation</h3>
                  <p className="text-xs text-slate-500">Updated automatically from your workload inputs.</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl bg-blue-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-blue-700">Recommended service model</p>
                  <p className="mt-1 text-2xl font-bold text-blue-950">{recommendation.serviceModel}</p>
                  <p className="mt-2 text-sm leading-5 text-blue-900">{recommendation.serviceReason}</p>
                </div>

                <div className="rounded-xl bg-emerald-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Recommended deployment</p>
                  <p className="mt-1 text-xl font-bold text-emerald-950">{recommendation.deploymentModel}</p>
                  <p className="mt-2 text-sm leading-5 text-emerald-900">{recommendation.deploymentReason}</p>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-slate-800">Workload considerations</h4>
                  <ul className="mt-2 space-y-2">
                    {recommendation.considerations.map((item, index) => (
                      <li key={index} className="flex gap-2 text-xs leading-5 text-slate-600">
                        <span className="mt-0.5 font-bold text-blue-600">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-4 flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><Database size={18}/></span>
                <div>
                  <h3 className="font-bold">Monthly cost analysis</h3>
                  <p className="text-xs text-slate-500">Estimated using the fictional ABES Cloud rate card.</p>
                </div>
              </div>
              <div className="rounded-xl bg-emerald-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Lowest estimated monthly cost</p>
                <p className="mt-1 text-xl font-bold text-emerald-950">{costComparison.cheapestModel}</p>
                <p className="mt-1 text-sm text-emerald-900">{formatINR(Math.min(...costRows.map((item) => item.total)))} per month</p>
              </div>
              <div className="mt-4 space-y-3">
                {costRows.map((item) => (
                  <div key={item.model} className={`rounded-xl border p-3 ${item.model === costComparison.cheapestModel ? 'border-emerald-300 bg-emerald-50/60' : 'border-slate-200'}`}>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-sm font-bold">{item.model}</p>
                      <p className="text-sm font-bold tabular-nums">{formatINR(item.total)}</p>
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                      <div><p className="text-slate-500">Compute</p><p className="mt-0.5 font-semibold">{formatINR(item.compute)}</p></div>
                      <div><p className="text-slate-500">Storage</p><p className="mt-0.5 font-semibold">{formatINR(item.storage)}</p></div>
                      <div><p className="text-slate-500">Data out</p><p className="mt-0.5 font-semibold">{formatINR(item.dataTransfer)}</p></div>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-slate-500">{item.details}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs leading-5 text-slate-500">All estimates are for a 30-day billing month. On-demand IaaS and PaaS use the hourly traffic curve; reserved IaaS is charged for all 720 hours. Storage and outbound data charges are shown separately.</p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-4 flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-50 text-violet-700"><Activity size={18}/></span>
                <div>
                  <h3 className="font-bold">24-hour auto scaling simulator</h3>
                  <p className="text-xs text-slate-500">VM Large capacity with 70% target utilisation and 1-hour scale-up delay.</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl bg-violet-50 p-3">
                  <p className="text-xs text-violet-700">Peak instances</p>
                  <p className="mt-1 text-xl font-bold text-violet-950">{scaling.peakInstances}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Over-provisioning waste</p>
                  <p className="mt-1 text-xl font-bold">{scaling.overProvisioningWastePercent}%</p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-3">
                  <p className="text-xs text-emerald-700">Monthly saving</p>
                  <p className="mt-1 text-xl font-bold text-emerald-950">{formatINR(scaling.moneySaved)}</p>
                </div>
                <div className={`rounded-xl p-3 ${scaling.slaBreachHours > 0 ? 'bg-amber-50' : 'bg-emerald-50'}`}>
                  <p className="text-xs text-slate-600">SLA breach hours</p>
                  <p className="mt-1 text-xl font-bold">{scaling.slaBreachHours}</p>
                </div>
              </div>

              <div className="mt-5">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold">Hourly instance comparison</h4>
                  <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-blue-500"/> Required</span>
                    <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-500"/> Available after delay</span>
                    <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-slate-300"/> Fixed peak</span>
                  </div>
                </div>
                <div className="space-y-2">
                  {scaling.hourlyData.map((item) => {
                    const maxInstances = Math.max(1, scaling.peakInstances);
                    return (
                      <div key={item.hour} className="grid grid-cols-[42px_1fr] items-center gap-2 text-xs">
                        <span className="font-medium text-slate-500">{item.hour}</span>
                        <div className="space-y-1">
                          <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full bg-blue-500" style={{ width: `${(item.requiredInstances / maxInstances) * 100}%` }} />
                          </div>
                          <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-100">
                            <div className={`h-full ${item.slaBreach ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${(item.availableInstances / maxInstances) * 100}%` }} />
                          </div>
                          <div className="flex h-1.5 overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full bg-slate-300" style={{ width: '100%' }} />
                          </div>
                        </div>
                        <div className="col-span-2 flex justify-between pl-[50px] text-[11px] text-slate-500">
                          <span>Required: {item.requiredInstances}</span>
                          <span>Available: {item.availableInstances}</span>
                          <span>Fixed: {item.fixedInstances}</span>
                          {item.slaBreach && <span className="font-semibold text-amber-700">SLA breach</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="text-xs text-slate-500">Fixed peak provisioning · monthly</p>
                  <p className="mt-1 text-lg font-bold">{formatINR(scaling.fixedMonthlyCost)}</p>
                  <p className="mt-1 text-xs text-slate-500">{scaling.totalFixedInstanceHours.toLocaleString('en-IN')} instance-hours per day × 30 days.</p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
                  <p className="text-xs text-emerald-700">Delayed autoscaling · monthly</p>
                  <p className="mt-1 text-lg font-bold text-emerald-950">{formatINR(scaling.autoscaledMonthlyCost)}</p>
                  <p className="mt-1 text-xs text-slate-500">{scaling.totalAutoscaledInstanceHours.toLocaleString('en-IN')} instance-hours per day × 30 days.</p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-5 text-slate-500">
                The simulator compares hourly required capacity with instances available after the 1-hour scale-up delay. Fixed provisioning keeps the peak instance count running for all 24 hours. SLA breach hours count hours where available capacity is below the entered traffic.
              </p>
              {scaling.slaBreachHours > 0 && (
                <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900">
                  Scale-up delay leaves some traffic above available capacity for {scaling.slaBreachHours} hour(s), with {scaling.totalUnservedRpsHours.toLocaleString('en-IN')} unserved requests/second-hours in the model.
                </p>
              )}
            </section>

            <div className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="font-bold">System parameters</h3><p className="mt-1 text-xs text-slate-500">Fixed by the Cloud Hackathon problem statement.</p><dl className="mt-4 space-y-3 text-sm">{[['Target utilisation','70%'],['Minimum instances','1 per hour'],['Scale-up delay','1 hour'],['Billing month','720 hours']].map(([a,b])=><div key={a} className="flex justify-between gap-3 border-b border-slate-100 pb-2"><dt className="text-slate-500">{a}</dt><dd className="font-semibold">{b}</dd></div>)}</dl></div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900"><b>Note:</b> Recommendations are rule-based guidance from your workload inputs. Cost estimates and autoscaling simulation will be shown in their respective sections.</div>
          </aside>
        </div>
      </div>
    </main>
  );
}
