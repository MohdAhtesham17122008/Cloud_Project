'use client';

import { useMemo, useState, type ReactNode, type ComponentType } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronRight,
  Cloud,
  Cpu,
  Database,
  Download,
  Gauge,
  GitCompareArrows,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  Network,
  RefreshCw,
  Save,
  Settings2,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  Zap,
  BookOpen,
} from 'lucide-react';
import { CLOUD_CONFIG } from '@/config/cloud';
import { getRecommendation } from '@/lib/recommendation';
import { calculateCosts } from '@/lib/cost';
import { simulateAutoScaling } from '@/lib/autoscaling';

type Template = 'custom' | 'college' | 'food';

const templates: Record<
  Exclude<Template, 'custom'>,
  { users: number; storage: number; dataOut: number; traffic: number[] }
> = {
  college: {
    users: 800,
    storage: 120,
    dataOut: 350,
    traffic: [18, 14, 12, 10, 13, 22, 38, 58, 72, 83, 76, 64, 58, 68, 88, 96, 82, 70, 61, 54, 45, 35, 27, 20],
  },
  food: {
    users: 1200,
    storage: 80,
    dataOut: 500,
    traffic: [12, 9, 7, 6, 8, 15, 28, 42, 55, 62, 58, 51, 48, 57, 75, 92, 100, 88, 70, 54, 42, 31, 23, 16],
  },
};

const navItems = [
  { label: 'Overview', href: '#overview', icon: LayoutDashboard },
  { label: 'Service Advisor', href: '#recommendation', icon: LayersIcon },
  { label: 'Deployment Advisor', href: '#deployment-advisor', icon: Network },
  { label: 'Cost Calculator', href: '#cost-analysis', icon: BarChart3 },
  { label: 'Auto Scaling', href: '#autoscaling', icon: Activity },
  { label: 'Cost Comparison', href: '/compare', icon: GitCompareArrows },
  { label: 'Saved Scenarios', href: '/scenarios', icon: Database },
  { label: 'How We Decide', href: '#decision-rules', icon: BookOpen },
];

function LayersIcon({ size = 18, className }: { size?: number; className?: string }) {
  return <Network size={size} className={className} />;
}

function money(value: number) {
  return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

function Panel({
  children,
  className = '',
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={`rounded-2xl border border-[#1e2b43] bg-[#0d1729] shadow-[0_14px_38px_rgba(0,0,0,.18)] ${className}`}
    >
      {children}
    </section>
  );
}

function SectionHeading({
  eyebrow,
  title,
  subtitle,
  icon: Icon,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  icon?: ComponentType<{ size?: number; className?: string }>;
}) {
  return (
    <div className="mb-5 flex items-start gap-3">
      {Icon && (
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-300">
          <Icon size={19} />
        </span>
      )}
      <div>
        {eyebrow && <p className="mb-1 text-[10px] font-bold uppercase tracking-[.18em] text-blue-300">{eyebrow}</p>}
        <h2 className="text-base font-bold tracking-tight text-slate-100">{title}</h2>
        {subtitle && <p className="mt-1 text-xs leading-5 text-slate-400">{subtitle}</p>}
      </div>
    </div>
  );
}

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
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [traffic, setTraffic] = useState(templates.college.traffic);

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

  const scaling = useMemo(() => simulateAutoScaling(traffic), [traffic]);
  const peak = Math.max(...traffic);
  const peakInstances = Math.max(
    CLOUD_CONFIG.minimumInstances,
    Math.ceil(peak / (CLOUD_CONFIG.rates.vmLarge.capacityRps * CLOUD_CONFIG.targetUtilisation))
  );
  const cheapestCost = Math.min(...costRows.map((item) => item.total));
  const savingVsOnDemand = Math.max(0, costComparison.onDemandIaaS.total - cheapestCost);
  const trafficMax = Math.max(100, ...traffic);

  const trafficPoints = traffic
    .map((value, index) => {
      const x = (index / 23) * 100;
      const y = 100 - (value / trafficMax) * 82 - 8;
      return `${x},${y}`;
    })
    .join(' ');

  const applyTemplate = (value: Template) => {
    setTemplate(value);
    setSaveMessage('');
    if (value !== 'custom') {
      const item = templates[value];
      setUsers(item.users);
      setStorage(item.storage);
      setDataOut(item.dataOut);
      setTraffic(item.traffic);
      setName(value === 'college' ? 'College ERP' : 'Food Delivery');
    } else {
      setName('My workload');
    }
  };

  const resetTraffic = () => {
    setTraffic(templates[template === 'food' ? 'food' : 'college'].traffic);
  };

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
      setSaveMessage(`Scenario saved successfully · ID #${result.scenario.id}`);
    } catch (error) {
      console.error('Save scenario error:', error);
      setSaveMessage(error instanceof Error ? error.message : 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  };

  const exportSummary = () => {
    const summary = [
      `CloudWise workload report: ${name}`,
      `Users: ${users}`,
      `Storage: ${storage} GB`,
      `Monthly data out: ${dataOut} GB`,
      `Peak traffic: ${peak} req/s`,
      `Recommended service: ${recommendation.serviceModel}`,
      `Recommended deployment: ${recommendation.deploymentModel}`,
      `Lowest cost model: ${costComparison.cheapestModel}`,
      `Estimated monthly cost: ${money(cheapestCost)}`,
      `SLA breach hours: ${scaling.slaBreachHours}`,
    ].join('\n');
    const blob = new Blob([summary], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'cloudwise-workload-summary.txt';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="cw-root min-h-screen bg-[#070d19] text-slate-100">
      <style jsx global>{`
        :root { color-scheme: dark; }
        html { scroll-behavior: smooth; scroll-padding-top: 92px; }
        body { background: #070d19; }
        .cw-root { background: radial-gradient(ellipse at 72% -12%, rgba(37,99,235,.13), transparent 38%), #070d19; }
        .cw-root ::selection { background: rgba(59,130,246,.35); color: #fff; }
        .cw-root aside { background: linear-gradient(180deg,#0a1426 0%,#080f1d 100%); border-color: rgba(71,93,130,.24); }
        .cw-root aside > a { background: rgba(8,15,29,.72); }
        .cw-root header { border-color: rgba(71,93,130,.28); background: rgba(7,14,27,.88); box-shadow: 0 8px 30px rgba(0,0,0,.12); }
        .cw-root .max-w-\[1500px\] { max-width: 1580px; }
        .cw-root section[id], .cw-root section[aria-labelledby] { scroll-margin-top: 100px; }
        .cw-root section.rounded-2xl, .cw-root section.rounded-\[22px\] { position: relative; }
        .cw-root section.rounded-2xl:not([aria-labelledby]) { transition: border-color .2s ease, box-shadow .2s ease; }
        .cw-root section.rounded-2xl:not([aria-labelledby]):hover { border-color: rgba(83,145,255,.32); }
        .cw-root .bg-\[\#0d1729\] { background: linear-gradient(145deg,rgba(16,29,51,.98),rgba(10,20,37,.98)); }
        .cw-root .bg-\[\#0a1425\] { background: rgba(8,19,36,.78); }
        .cw-root .border-\[\#1e2b43\] { border-color: rgba(73,99,143,.32); }
        .cw-root .border-\[\#263750\] { border-color: rgba(73,99,143,.38); }
        .cw-root .cw-input {
          width: 100%; border: 1px solid #2a3d5d; border-radius: 11px;
          background: #081326; color: #e7eefb; padding: 11px 13px;
          font-size: 13px; outline: none; transition: border-color .18s ease, box-shadow .18s ease, background .18s ease;
        }
        .cw-root .cw-input:hover { border-color: #46618a; }
        .cw-root .cw-input:focus { border-color: #4b91ff; background: #0a1930; box-shadow: 0 0 0 3px rgba(57,133,255,.16); }
        .cw-root .cw-input::-webkit-inner-spin-button { opacity: .5; }
        .cw-root .cw-button { transition: transform .18s ease, background .18s ease, border-color .18s ease, box-shadow .18s ease; }
        .cw-root .cw-button:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 8px 22px rgba(37,99,235,.13); }
        .cw-root button:focus-visible, .cw-root a:focus-visible, .cw-root input:focus-visible { outline: 2px solid #60a5fa; outline-offset: 3px; }
        .cw-root nav a { min-height: 44px; }
        .cw-root nav a:not([class*=bg-blue]) { border-radius: 12px; }
        .cw-root .cw-scroll { scrollbar-width: thin; scrollbar-color: #344a6c transparent; }
        .cw-root .cw-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
        .cw-root .cw-scroll::-webkit-scrollbar-thumb { background: #344a6c; border-radius: 99px; }
        @media (min-width: 1024px) {
          .cw-root aside { box-shadow: 12px 0 36px rgba(0,0,0,.12); }
          .cw-root .lg\:ml-\[270px\] { margin-left: 270px; }
        }
        @media (max-width: 640px) {
          .cw-root header { height: 66px; }
          .cw-root .mx-auto.max-w-\[1500px\] { padding-top: 18px; }
          .cw-root section.rounded-\[22px\] { border-radius: 18px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .cw-root *, .cw-root *::before, .cw-root *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; }
        }
      `}</style>

      <div className="flex min-h-screen">
        <aside className="hidden w-[270px] shrink-0 border-r border-[#1b2940] bg-[#091222] lg:fixed lg:inset-y-0 lg:flex lg:flex-col">
          <Link href="/" className="flex h-[76px] items-center gap-3 border-b border-[#1b2940] px-6">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-600/20">
              <Cloud size={23} />
            </span>
            <span>
              <span className="block text-lg font-extrabold tracking-tight text-white">CloudWise</span>
              <span className="block text-[10px] font-medium tracking-wide text-slate-400">SERVICE & COST ADVISOR</span>
            </span>
          </Link>

          <div className="px-4 pt-7">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-slate-500">Cloud console</p>
            <nav className="space-y-1">
              {navItems.map((item, index) => {
                const Icon = item.icon;
                const active = index === 0;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition ${
                      active
                        ? 'border border-blue-400/25 bg-blue-500/15 text-white shadow-[0_0_22px_rgba(37,99,235,.09)]'
                        : 'border border-transparent text-slate-400 hover:bg-[#111f35] hover:text-slate-100'
                    }`}
                  >
                    <Icon size={17} className={active ? 'text-blue-300' : 'text-slate-500 group-hover:text-blue-300'} />
                    <span className="min-w-0 flex-1">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="mt-auto p-4">
            <div className="rounded-2xl border border-blue-400/15 bg-gradient-to-br from-[#14284b] to-[#101a31] p-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-200">Student label</span>
                <span className="rounded-full bg-indigo-400/15 px-2.5 py-1 text-[10px] font-bold text-indigo-200">Roll #723</span>
              </div>
              <p className="mt-3 text-xs font-semibold text-slate-200">ABES Engineering College</p>
              <p className="mt-1 text-xs leading-5 text-slate-400">Cloud Hackathon 2026 · VAR-24</p>
              <div className="mt-4 flex items-center gap-2 text-[10px] font-semibold text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                Official rate card active
              </div>
            </div>
          <Link href="/api/health"className="mt-3 flex items-center gap-2 px-2 py-2 text-xs text-slate-500 hover:text-slate-200">
              <LifeBuoy size={14} /> System status & help
            </Link>
          </div>
        </aside>

        <div className="min-w-0 flex-1 lg:ml-[270px]">
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#1b2940] bg-[#080f1e]/90 px-4 backdrop-blur-xl sm:px-7">
            <div className="flex items-center gap-3">
              <button
                className="cw-button grid h-9 w-9 place-items-center rounded-lg border border-[#273650] text-slate-300 lg:hidden"
                onClick={() => setMobileNavOpen((open) => !open)}
                aria-label="Toggle navigation"
              >
                {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
              <div>
                <p className="text-sm font-bold text-white sm:text-base">Overview Dashboard</p>
                <p className="hidden text-[11px] text-slate-500 sm:block">Official ABES Cloud Hackathon 2026 · Cost & Elasticity Console</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3 py-2 text-[10px] font-semibold text-indigo-200 sm:inline-flex">
                <ShieldCheck size={13} /> Roll #723
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-[10px] font-semibold text-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> DB ready
              </span>
              <Link href="/api/health" target="_blank" className="hidden items-center gap-2 rounded-full border border-[#293852] bg-[#101b2e] px-3 py-2 text-[10px] font-semibold text-slate-300 hover:border-blue-400/40 sm:inline-flex">
                <Activity size={13} className="text-emerald-300" /> API healthy
              </Link>
            </div>
          </header>

          {mobileNavOpen && (
            <div className="border-b border-[#1b2940] bg-[#0b1628] p-3 lg:hidden">
              <div className="grid grid-cols-2 gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link key={item.label} href={item.href} onClick={() => setMobileNavOpen(false)} className="flex items-center gap-2 rounded-lg border border-[#253650] px-3 py-3 text-xs font-semibold text-slate-300">
                      <Icon size={15} className="text-blue-300" /> {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mx-auto max-w-[1500px] space-y-6 px-4 py-6 sm:px-7 sm:py-8">
            <section id="overview" className="relative overflow-hidden rounded-[22px] border border-blue-400/20 bg-gradient-to-br from-[#14284a] via-[#101d37] to-[#151a3c] p-5 shadow-[0_20px_60px_rgba(0,0,0,.22)] sm:p-7 lg:p-8">
              <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
              <div className="pointer-events-none absolute bottom-[-100px] right-[28%] h-52 w-52 rounded-full bg-indigo-500/10 blur-3xl" />
              <div className="relative flex flex-col justify-between gap-6 xl:flex-row xl:items-center">
                <div className="max-w-3xl">
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-bold text-emerald-200">
                    <Sparkles size={13} /> CLOUD PLANNING WORKSPACE · LIVE MODEL
                  </span>
                  <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-[34px]">
                    Make smarter cloud decisions.
                    <span className="block bg-gradient-to-r from-blue-300 to-cyan-200 bg-clip-text text-transparent">Control cost. Plan for every spike.</span>
                  </h1>
                  <p className="mt-3 max-w-2xl text-xs leading-6 text-slate-300 sm:text-sm">
                    Model your workload, compare all five infrastructure options and understand how a one-hour scale-up delay affects service capacity.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2 text-[10px] font-medium text-slate-300">
                    <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">70% target utilisation</span>
                    <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">Minimum 1 instance</span>
                    <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">1-hour scale-up delay</span>
                    <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">30-day billing month</span>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link href="/compare" className="cw-button inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 px-4 py-3 text-xs font-bold text-white shadow-lg shadow-blue-600/20">
                    <GitCompareArrows size={15} /> Compare options <ArrowUpRight size={14} />
                  </Link>
                  <a href="#planner" className="cw-button inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs font-bold text-slate-100 hover:bg-white/10">
                    <Zap size={15} /> Edit workload
                  </a>
                </div>
              </div>
            </section>

            <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {[
                { label: 'Lowest monthly cost', value: money(cheapestCost), note: costComparison.cheapestModel, icon: Database, tone: 'emerald', delta: 'Best estimate' },
                { label: 'Recommended service', value: recommendation.serviceModel, note: 'Based on workload fit', icon: LayersIcon, tone: 'blue', delta: 'Advisor result' },
                { label: 'Deployment model', value: recommendation.deploymentModel, note: 'Based on control & data', icon: Network, tone: 'violet', delta: 'Advisor result' },
                { label: 'Peak traffic', value: `${peak} req/s`, note: `${peakInstances} large VM instance(s)`, icon: Activity, tone: 'cyan', delta: '24-hour profile' },
                { label: 'SLA breach hours', value: `${scaling.slaBreachHours} hrs`, note: scaling.slaBreachHours ? 'Review scale-up delay' : 'No breach detected', icon: ShieldCheck, tone: scaling.slaBreachHours ? 'amber' : 'emerald', delta: 'Autoscaling model' },
              ].map((item) => {
                const Icon = item.icon;
                const tones: Record<string, string> = {
                  emerald: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',
                  blue: 'border-blue-400/20 bg-blue-400/10 text-blue-300',
                  violet: 'border-violet-400/20 bg-violet-400/10 text-violet-300',
                  cyan: 'border-cyan-400/20 bg-cyan-400/10 text-cyan-300',
                  amber: 'border-amber-400/20 bg-amber-400/10 text-amber-300',
                };
                return (
                  <div key={item.label} className="rounded-2xl border border-[#1e2b43] bg-[#0d1729] p-4 shadow-[0_12px_30px_rgba(0,0,0,.14)]">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[10px] font-bold uppercase tracking-[.12em] text-slate-400">{item.label}</p>
                      <span className={`grid h-9 w-9 place-items-center rounded-xl border ${tones[item.tone]}`}><Icon size={17} /></span>
                    </div>
                    <p className="mt-3 truncate text-xl font-extrabold tracking-tight text-white sm:text-2xl">{item.value}</p>
                    <p className="mt-1 truncate text-[10px] text-slate-400">{item.note}</p>
                    <p className="mt-3 text-[9px] font-semibold uppercase tracking-wider text-slate-500">{item.delta}</p>
                  </div>
                );
              })}
            </section>

            <section className="grid gap-5 xl:grid-cols-[1fr_1.35fr]">
              <Panel className="p-5 sm:p-6">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <SectionHeading title="Monthly cost comparison" subtitle="Estimated monthly totals across the five rate-card options." icon={BarChart3} />
                  <span className="mb-5 rounded-lg border border-[#263750] px-2 py-1 text-[9px] font-semibold text-slate-400">INR / month</span>
                </div>
                <div className="flex h-[190px] items-end gap-3 border-b border-[#263750] px-1 pb-2">
                  {costRows.map((item, index) => {
                    const max = Math.max(...costRows.map((row) => row.total), 1);
                    const height = Math.max(5, (item.total / max) * 100);
                    const colors = ['#3985ff', '#8b72f6', '#19b6ce', '#e6a84b', '#16b887'];
                    return (
                      <div key={item.model} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                        <span className="text-[9px] font-bold text-slate-300">{money(item.total)}</span>
                        <div className="flex h-[130px] w-full items-end">
                          <div className="w-full rounded-t-md opacity-90 transition-all duration-300" style={{ height: `${height}%`, background: colors[index], boxShadow: `0 0 18px ${colors[index]}30` }} />
                        </div>
                        <span className="w-full truncate text-center text-[9px] text-slate-400">{['On-demand', 'Reserved', 'PaaS', 'SaaS', 'On-prem'][index]}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-400/15 bg-emerald-400/[.06] p-3">
                  <div>
                    <p className="text-[10px] font-semibold text-emerald-200">Lowest estimated option</p>
                    <p className="mt-1 text-sm font-bold text-white">{costComparison.cheapestModel}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-extrabold text-emerald-300">{money(cheapestCost)}</p>
                    <p className="text-[9px] text-slate-400">per month</p>
                  </div>
                </div>
              </Panel>

              <Panel className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <SectionHeading title="24-hour workload profile" subtitle="Traffic demand against the 70% safe-capacity planning target." icon={Activity} />
                  <span className="mb-5 inline-flex items-center gap-1 rounded-lg border border-blue-400/20 bg-blue-400/10 px-2 py-1 text-[9px] font-semibold text-blue-200"><span className="h-1.5 w-1.5 rounded-full bg-blue-400" /> Live inputs</span>
                </div>
                <div className="relative h-[190px] overflow-hidden rounded-xl border border-[#1d2b42] bg-[#091426] p-3">
                  <div className="absolute inset-x-3 top-5 flex flex-col justify-between" style={{ height: '145px' }}>
                    {[0, 1, 2, 3].map((line) => <div key={line} className="border-t border-dashed border-slate-700/60" />)}
                  </div>
                  <div className="absolute left-3 top-3 text-[9px] text-slate-500">{trafficMax} req/s</div>
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="relative h-full w-full overflow-visible">
                    <defs>
                      <linearGradient id="trafficFill" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity=".34" />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <polygon points={`0,100 ${trafficPoints} 100,100`} fill="url(#trafficFill)" />
                    <polyline points={trafficPoints} fill="none" stroke="#60a5fa" strokeWidth="1.7" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
                    {traffic.map((value, index) => (
                      <circle key={index} cx={(index / 23) * 100} cy={100 - (value / trafficMax) * 82 - 8} r={index === traffic.indexOf(peak) ? 1.8 : 0.9} fill={index === traffic.indexOf(peak) ? '#fb7185' : '#93c5fd'} stroke="#0b1729" strokeWidth=".5" />
                    ))}
                  </svg>
                  <div className="absolute bottom-2 left-3 right-3 flex justify-between text-[9px] text-slate-500"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>23:00</span></div>
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-[10px] text-slate-400">
                  <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-blue-400" /> Traffic demand</span>
                  <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-rose-400" /> Peak point</span>
                  <span className="ml-auto font-semibold text-slate-300">Peak: {peak} req/s</span>
                </div>
              </Panel>
            </section>

            <section className="grid gap-5 xl:grid-cols-[1.35fr_.85fr]">
              <Panel id="planner" className="scroll-mt-24 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <SectionHeading eyebrow="Workload configuration" title="Define your workload" subtitle="Choose a starting profile, then tune the values to match your application." icon={Settings2} />
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[9px] font-semibold text-emerald-200"><ShieldCheck size={12} /> Simulated pricing</span>
                </div>

                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Select a workload profile</p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {[
                    { value: 'college' as Template, title: 'College ERP', sub: '800 student users', icon: BookOpen },
                    { value: 'food' as Template, title: 'Food delivery', sub: '1,200 active users', icon: Activity },
                    { value: 'custom' as Template, title: 'Custom profile', sub: 'Your own assumptions', icon: Settings2 },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = template === item.value;
                    return (
                      <button key={item.value} onClick={() => applyTemplate(item.value)} className={`cw-button flex items-center gap-3 rounded-xl border p-3 text-left ${active ? 'border-blue-400/60 bg-blue-500/10 ring-1 ring-blue-400/20' : 'border-[#263750] bg-[#0a1425] hover:border-blue-400/30'}`}>
                        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${active ? 'bg-blue-500/20 text-blue-300' : 'bg-[#17243a] text-slate-400'}`}><Icon size={17} /></span>
                        <span className="min-w-0"><span className="block text-xs font-bold text-slate-100">{item.title}</span><span className="mt-1 block text-[9px] text-slate-500">{item.sub}</span></span>
                        {active && <Check size={14} className="ml-auto text-blue-300" />}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label className="block"><span className="mb-1.5 block text-[11px] font-semibold text-slate-300">Workload name</span><input className="cw-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. College ERP" /></label>
                  <label className="block"><span className="mb-1.5 block text-[11px] font-semibold text-slate-300">Expected users</span><span className="relative block"><Users size={15} className="absolute left-3 top-3 text-slate-500" /><input className="cw-input pl-9" type="number" min="1" value={users} onChange={(e) => setUsers(Math.max(1, Number(e.target.value)))} /></span></label>
                  <label className="block"><span className="mb-1.5 block text-[11px] font-semibold text-slate-300">Storage required (GB)</span><span className="relative block"><Database size={15} className="absolute left-3 top-3 text-slate-500" /><input className="cw-input pl-9" type="number" min="0" value={storage} onChange={(e) => setStorage(Math.max(0, Number(e.target.value)))} /></span></label>
                  <label className="block"><span className="mb-1.5 block text-[11px] font-semibold text-slate-300">Monthly data out (GB)</span><span className="relative block"><Network size={15} className="absolute left-3 top-3 text-slate-500" /><input className="cw-input pl-9" type="number" min="0" value={dataOut} onChange={(e) => setDataOut(Math.max(0, Number(e.target.value)))} /></span></label>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#263750] bg-[#0a1425] p-3">
                    <input type="checkbox" checked={osControl} onChange={(e) => setOsControl(e.target.checked)} className="mt-0.5 h-4 w-4 accent-blue-500" />
                    <span><span className="block text-[11px] font-bold text-slate-200">OS-level control required</span><span className="mt-1 block text-[10px] leading-4 text-slate-500">Application needs direct operating-system access.</span></span>
                  </label>
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#263750] bg-[#0a1425] p-3">
                    <input type="checkbox" checked={campusData} onChange={(e) => setCampusData(e.target.checked)} className="mt-0.5 h-4 w-4 accent-blue-500" />
                    <span><span className="block text-[11px] font-bold text-slate-200">Data must stay on campus</span><span className="mt-1 block text-[10px] leading-4 text-slate-500">Data residency or campus control is required.</span></span>
                  </label>
                </div>

                <div className="mt-6 border-t border-[#202e45] pt-5">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div><h3 className="text-sm font-bold text-slate-100">24-hour traffic curve</h3><p className="mt-1 text-[10px] text-slate-500">Requests per second for each hour. Values update the model instantly.</p></div>
                    <button onClick={resetTraffic} className="cw-button inline-flex items-center gap-2 rounded-lg border border-[#2a3a54] px-3 py-2 text-[10px] font-semibold text-slate-300 hover:bg-[#17243a]"><RefreshCw size={12} /> Reset profile</button>
                  </div>
                  <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[
                      ['Peak traffic', `${peak} req/s`, 'text-blue-300'],
                      ['Peak VM Large', `${peakInstances} inst.`, 'text-violet-300'],
                      ['Hours defined', '24 / 24', 'text-cyan-300'],
                      ['Target utilisation', '70%', 'text-emerald-300'],
                    ].map(([label, value, tone]) => <div key={label} className="rounded-xl border border-[#263750] bg-[#0a1425] p-3"><p className="text-[9px] text-slate-500">{label}</p><p className={`mt-1 text-base font-extrabold ${tone}`}>{value}</p></div>)}
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3 lg:grid-cols-4">
                    {traffic.map((value, index) => (
                      <label key={index} className="flex items-center gap-2">
                        <span className="w-10 shrink-0 text-[10px] font-medium text-slate-500">{String(index).padStart(2, '0')}:00</span>
                        <input aria-label={`Requests per second at ${index}:00`} className="cw-input !px-2 !py-2 text-center !text-xs" type="number" min="0" max="100000" value={value} onChange={(e) => setTraffic((old) => old.map((current, i) => i === index ? Math.max(0, Math.min(100000, Number(e.target.value))) : current))} />
                      </label>
                    ))}
                  </div>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#202e45] pt-4">
                    <p className="text-[10px] text-slate-500">Minimum one instance is maintained in the simulation.</p>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={exportSummary} className="cw-button inline-flex items-center gap-2 rounded-xl border border-[#2a3a54] px-4 py-2.5 text-[11px] font-bold text-slate-300 hover:bg-[#17243a]"><Download size={14} /> Export summary</button>
                      <button onClick={saveScenario} disabled={saving} className="cw-button inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 px-5 py-2.5 text-[11px] font-bold text-white shadow-lg shadow-blue-600/20 disabled:cursor-not-allowed disabled:opacity-60"><Save size={14} /> {saving ? 'Saving...' : 'Save scenario'}</button>
                    </div>
                  </div>
                  {saveMessage && <p role="status" className={`mt-3 rounded-lg border px-3 py-2 text-xs font-semibold ${saveMessage.includes('successfully') ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-200' : 'border-rose-400/20 bg-rose-400/10 text-rose-200'}`}>{saveMessage}</p>}
                </div>
              </Panel>

              <div className="space-y-5">
                <Panel id="recommendation" className="scroll-mt-24 p-5 sm:p-6">
                  <SectionHeading eyebrow="Decision engine" title="Cloud service advisor" subtitle="Recommendation recalculated from your current workload." icon={Sparkles} />
                  <div className="rounded-xl border border-blue-400/20 bg-gradient-to-br from-blue-500/15 to-indigo-500/[.06] p-4">
                    <p className="text-[9px] font-bold uppercase tracking-[.16em] text-blue-300">Recommended service model</p>
                    <p className="mt-2 text-2xl font-extrabold text-white">{recommendation.serviceModel}</p>
                    <p className="mt-2 text-[11px] leading-5 text-slate-300">{recommendation.serviceReason}</p>
                  </div>
                  <div id="deployment-advisor" className="mt-3 scroll-mt-24 rounded-xl border border-emerald-400/20 bg-emerald-400/[.07] p-4">
                    <p className="text-[9px] font-bold uppercase tracking-[.16em] text-emerald-300">Recommended deployment</p>
                    <p className="mt-2 text-xl font-extrabold text-white">{recommendation.deploymentModel}</p>
                    <p className="mt-2 text-[11px] leading-5 text-slate-300">{recommendation.deploymentReason}</p>
                  </div>
                  <div className="mt-4">
                    <p className="mb-2 text-[11px] font-bold text-slate-200">Workload considerations</p>
                    <ul className="space-y-2">
                      {recommendation.considerations.map((item, index) => <li key={index} className="flex gap-2 text-[10px] leading-5 text-slate-400"><span className="mt-0.5 text-blue-300">◆</span>{item}</li>)}
                    </ul>
                  </div>
                </Panel>

                <Panel id="cost-analysis" className="scroll-mt-24 p-5 sm:p-6">
                  <SectionHeading eyebrow="Rate card · INR" title="Cost breakdown" subtitle="Five pricing models using the official fictional ABES rate card." icon={Database} />
                  <div className="mb-4 rounded-xl border border-emerald-400/20 bg-emerald-400/[.07] p-4">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-emerald-300">Lowest estimated monthly cost</p>
                    <p className="mt-1 text-xl font-extrabold text-white">{money(cheapestCost)}<span className="ml-1 text-[10px] font-medium text-slate-400">/ month</span></p>
                    <p className="mt-1 text-[10px] text-emerald-200">{costComparison.cheapestModel}</p>
                  </div>
                  <div className="space-y-2">
                    {costRows.map((item) => {
                      const best = item.total === cheapestCost;
                      return (
                        <div key={item.model} className={`rounded-xl border p-3 ${best ? 'border-emerald-400/40 bg-emerald-400/[.07]' : 'border-[#263750] bg-[#0a1425]'}`}>
                          <div className="flex items-center justify-between gap-2"><p className="text-[11px] font-bold text-slate-200">{item.model}</p><p className="text-xs font-extrabold text-white">{money(item.total)}</p></div>
                          <div className="mt-2 grid grid-cols-3 gap-2 text-[9px]"><div><p className="text-slate-500">Compute</p><p className="mt-1 font-semibold text-slate-300">{money(item.compute)}</p></div><div><p className="text-slate-500">Storage</p><p className="mt-1 font-semibold text-slate-300">{money(item.storage)}</p></div><div><p className="text-slate-500">Data out</p><p className="mt-1 font-semibold text-slate-300">{money(item.dataTransfer)}</p></div></div>
                          {best && <p className="mt-2 inline-flex items-center gap-1 text-[9px] font-bold text-emerald-300"><Check size={11} /> Lowest cost option</p>}
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-3 text-[9px] leading-4 text-slate-500">Estimates use a 30-day billing month. Storage and outbound transfer are included in every model.</p>
                </Panel>
              </div>
            </section>

            <Panel id="autoscaling" className="scroll-mt-24 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <SectionHeading eyebrow="Elasticity simulator" title="24-hour auto scaling analysis" subtitle="Capacity available after the one-hour scale-up delay, compared with required instances." icon={Gauge} />
                <span className="inline-flex items-center gap-2 rounded-lg border border-violet-400/20 bg-violet-400/10 px-3 py-2 text-[9px] font-semibold text-violet-200"><Cpu size={13} /> VM Large · 70% target</span>
              </div>
              <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                  ['Peak instances', scaling.peakInstances, 'text-blue-300'],
                  ['SLA breach hours', scaling.slaBreachHours, scaling.slaBreachHours ? 'text-amber-300' : 'text-emerald-300'],
                  ['Over-provisioning waste', `${scaling.overProvisioningWastePercent}%`, 'text-violet-300'],
                  ['Estimated monthly saving', money(scaling.moneySaved), 'text-emerald-300'],
                ].map(([label, value, tone]) => <div key={label} className="rounded-xl border border-[#263750] bg-[#0a1425] p-4"><p className="text-[10px] text-slate-500">{label}</p><p className={`mt-2 text-xl font-extrabold ${tone}`}>{value}</p></div>)}
              </div>
              <div className="overflow-x-auto cw-scroll">
                <div className="min-w-[620px]">
                  <div className="mb-3 grid grid-cols-[54px_1fr_1fr_1fr] gap-3 px-2 text-[9px] font-bold uppercase tracking-wider text-slate-500"><span>Hour</span><span>Required</span><span>Available</span><span>Fixed peak</span></div>
                  <div className="space-y-2">
                    {scaling.hourlyData.map((item) => {
                      const max = Math.max(1, scaling.peakInstances);
                      return (
                        <div key={item.hour} className="grid grid-cols-[54px_1fr_1fr_1fr] items-center gap-3 rounded-lg border border-[#1c2a40] bg-[#0a1425] px-2 py-2">
                          <span className="text-[10px] font-semibold text-slate-400">{item.hour}</span>
                          <div><div className="mb-1 flex justify-between text-[9px] text-slate-500"><span>Demand</span><b className="text-slate-300">{item.requiredInstances}</b></div><div className="h-2 overflow-hidden rounded-full bg-[#1d2a40]"><div className="h-full rounded-full bg-blue-400" style={{ width: `${Math.min(100, (item.requiredInstances / max) * 100)}%` }} /></div></div>
                          <div><div className="mb-1 flex justify-between text-[9px] text-slate-500"><span>After delay</span><b className={item.slaBreach ? 'text-amber-300' : 'text-emerald-300'}>{item.availableInstances}</b></div><div className="h-2 overflow-hidden rounded-full bg-[#1d2a40]"><div className={`h-full rounded-full ${item.slaBreach ? 'bg-amber-400' : 'bg-emerald-400'}`} style={{ width: `${Math.min(100, (item.availableInstances / max) * 100)}%` }} /></div></div>
                          <div><div className="mb-1 flex justify-between text-[9px] text-slate-500"><span>Fixed</span><b className="text-slate-300">{item.fixedInstances}</b></div><div className="h-2 overflow-hidden rounded-full bg-[#1d2a40]"><div className="h-full rounded-full bg-slate-500" style={{ width: '100%' }} /></div></div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#263750] bg-[#0a1425] p-4"><p className="text-[10px] text-slate-500">Fixed peak provisioning · monthly</p><p className="mt-2 text-xl font-extrabold text-slate-100">{money(scaling.fixedMonthlyCost)}</p><p className="mt-1 text-[9px] text-slate-500">{scaling.totalFixedInstanceHours.toLocaleString('en-IN')} instance-hours per day × 30 days</p></div>
                <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[.06] p-4"><p className="text-[10px] text-emerald-300">Delayed autoscaling · monthly</p><p className="mt-2 text-xl font-extrabold text-white">{money(scaling.autoscaledMonthlyCost)}</p><p className="mt-1 text-[9px] text-slate-500">{scaling.totalAutoscaledInstanceHours.toLocaleString('en-IN')} instance-hours per day × 30 days</p></div>
              </div>
              {scaling.slaBreachHours > 0 && <p className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/[.07] p-3 text-[10px] leading-5 text-amber-200">Scale-up delay leaves traffic above available capacity for {scaling.slaBreachHours} hour(s). The model records {scaling.totalUnservedRpsHours.toLocaleString('en-IN')} unserved requests/second-hours.</p>}
            </Panel>

            <Panel id="decision-rules" className="scroll-mt-24 p-5 sm:p-6">
              <SectionHeading
                eyebrow="Transparent decision framework"
                title="How CloudWise makes its recommendations"
                subtitle="The advisor uses the workload details and the ABES simulation assumptions shown below. Results update when you change the inputs."
                icon={BookOpen}
              />
              <div className="grid gap-3 md:grid-cols-3">
                <div className="rounded-xl border border-[#263750] bg-[#0a1425] p-4">
                  <span className="grid h-9 w-9 place-items-center rounded-lg border border-blue-400/20 bg-blue-400/10 text-blue-300"><LayersIcon size={17} /></span>
                  <h3 className="mt-3 text-xs font-bold text-slate-100">Service model</h3>
                  <p className="mt-2 text-[11px] leading-5 text-slate-400">Considers workload size, operational responsibility and whether the application needs infrastructure-level control or a managed platform.</p>
                </div>
                <div className="rounded-xl border border-[#263750] bg-[#0a1425] p-4">
                  <span className="grid h-9 w-9 place-items-center rounded-lg border border-emerald-400/20 bg-emerald-400/10 text-emerald-300"><Network size={17} /></span>
                  <h3 className="mt-3 text-xs font-bold text-slate-100">Deployment model</h3>
                  <p className="mt-2 text-[11px] leading-5 text-slate-400">Considers data residency, campus requirements and the need for operating-system control when evaluating deployment choices.</p>
                </div>
                <div className="rounded-xl border border-[#263750] bg-[#0a1425] p-4">
                  <span className="grid h-9 w-9 place-items-center rounded-lg border border-cyan-400/20 bg-cyan-400/10 text-cyan-300"><Gauge size={17} /></span>
                  <h3 className="mt-3 text-xs font-bold text-slate-100">Cost & elasticity</h3>
                  <p className="mt-2 text-[11px] leading-5 text-slate-400">Applies the fictional ABES rate card, 70% target utilisation, a minimum of one instance and a one-hour scale-up delay.</p>
                </div>
              </div>
            </Panel>

            <section aria-labelledby="modules-heading" className="scroll-mt-24">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-300">Your cloud toolkit</p>
                  <h2 id="modules-heading" className="mt-1 text-xl font-extrabold tracking-tight text-white">Explore CloudWise intelligence</h2>
                  <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-400">Each workspace solves a different part of the cloud planning decision—from architecture fit to cost, capacity and saved evidence.</p>
                </div>
                <span className="rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1.5 text-[10px] font-semibold text-blue-200">7 connected workspaces</span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {[
                  {
                    title: 'Service Advisor',
                    description: 'Find whether IaaS, PaaS or SaaS best matches your workload and operational needs.',
                    detail: `Current fit: ${recommendation.serviceModel}`,
                    href: '#recommendation',
                    icon: LayersIcon,
                    tone: 'blue',
                    tag: 'Architecture fit',
                  },
                  {
                    title: 'Deployment Advisor',
                    description: 'Evaluate Public, Private, Hybrid and Community deployment using data and control requirements.',
                    detail: `Suggested: ${recommendation.deploymentModel}`,
                    href: '#deployment-advisor',
                    icon: Network,
                    tone: 'violet',
                    tag: 'Deployment strategy',
                  },
                  {
                    title: 'Cost Intelligence',
                    description: 'Break down compute, storage and data transfer across five pricing approaches.',
                    detail: `Lowest estimate: ${money(cheapestCost)} / month`,
                    href: '#cost-analysis',
                    icon: Database,
                    tone: 'cyan',
                    tag: 'Rate-card estimator',
                  },
                  {
                    title: 'Elasticity Lab',
                    description: 'Inspect hourly capacity, scale-up delay, over-provisioning and service-level risk.',
                    detail: `${scaling.slaBreachHours} SLA-risk hour(s) in this profile`,
                    href: '#autoscaling',
                    icon: Activity,
                    tone: 'amber',
                    tag: '24-hour simulation',
                  },
                  {
                    title: '5-Model Cost Compare',
                    description: 'Compare On-Demand, Reserved, PaaS, SaaS and On-Premise side by side.',
                    detail: `Potential saving vs On-Demand: ${money(savingVsOnDemand)}`,
                    href: '/compare',
                    icon: GitCompareArrows,
                    tone: 'emerald',
                    tag: 'Decision comparison',
                  },
                  {
                    title: 'Scenario Library',
                    description: 'Save workload assumptions to PostgreSQL and reopen or share a scenario link.',
                    detail: 'Persistent history · Shareable scenario URLs',
                    href: '/scenarios',
                    icon: ShieldCheck,
                    tone: 'indigo',
                    tag: 'Neon Postgres',
                  },
                  {
                    title: 'Decision Explainer',
                    description: 'Understand the rules, formulas and simulation assumptions behind each result.',
                    detail: 'Transparent rules · 70% utilisation target',
                    href: '#decision-rules',
                    icon: BookOpen,
                    tone: 'rose',
                    tag: 'Explainable results',
                  },
                ].map((module) => {
                  const Icon = module.icon;
                  const tones: Record<string, string> = {
                    blue: 'border-blue-400/20 bg-blue-400/10 text-blue-300',
                    violet: 'border-violet-400/20 bg-violet-400/10 text-violet-300',
                    cyan: 'border-cyan-400/20 bg-cyan-400/10 text-cyan-300',
                    amber: 'border-amber-400/20 bg-amber-400/10 text-amber-300',
                    emerald: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',
                    indigo: 'border-indigo-400/20 bg-indigo-400/10 text-indigo-300',
                    rose: 'border-rose-400/20 bg-rose-400/10 text-rose-300',
                  };
                  return (
                    <Link
                      key={module.title}
                      href={module.href}
                      className="group flex min-h-[205px] flex-col rounded-2xl border border-[#1e2b43] bg-gradient-to-br from-[#101b30] to-[#0b1425] p-5 shadow-[0_12px_30px_rgba(0,0,0,.14)] transition duration-200 hover:-translate-y-1 hover:border-blue-400/40 hover:shadow-[0_16px_36px_rgba(20,90,190,.12)]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className={`grid h-11 w-11 place-items-center rounded-xl border ${tones[module.tone]}`}>
                          <Icon size={19} />
                        </span>
                        <span className="rounded-full border border-[#2a3a54] bg-[#0a1425] px-2.5 py-1 text-[9px] font-semibold text-slate-400">{module.tag}</span>
                      </div>
                      <h3 className="mt-4 text-sm font-bold text-slate-100">{module.title}</h3>
                      <p className="mt-1 flex-1 text-[11px] leading-5 text-slate-400">{module.description}</p>
                      <div className="mt-3 rounded-lg border border-[#263750] bg-[#091426]/80 px-3 py-2">
                        <p className="text-[10px] font-semibold text-slate-300">{module.detail}</p>
                      </div>
                      <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-blue-300 transition group-hover:gap-2 group-hover:text-blue-200">Open workspace <ArrowUpRight size={13} /></span>
                    </Link>
                  );
                })}
              </div>
            </section>

            <footer className="flex flex-col justify-between gap-3 border-t border-[#1b2940] py-5 text-[10px] text-slate-500 sm:flex-row sm:items-center">
              <p>CloudWise · Smart Cloud Service & Cost Advisor</p>
              <p>ABES Cloud Hackathon · Educational simulation · No real cloud resources are provisioned.</p>
              <Link href="/scenarios" className="inline-flex items-center gap-1 font-semibold text-blue-300 hover:text-blue-200">Open saved scenarios <ArrowUpRight size={12} /></Link>
            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}
