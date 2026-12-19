
import {
  ArrowRight,
  Activity,
  Cloud,
  CloudCog,
  Database,
  Gauge,
  GitCompareArrows,
  Network,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';

const capabilities = [
  {
    icon: CloudCog,
    number: '01',
    title: 'Workload-aware recommendations',
    text: 'Evaluate IaaS, PaaS and SaaS against workload size, control requirements and operational responsibility.',
    accent: 'blue',
  },
  {
    icon: GitCompareArrows,
    number: '02',
    title: 'Five-model cost intelligence',
    text: 'Compare On-Demand, Reserved, PaaS, SaaS and On-Premise estimates using one consistent rate card.',
    accent: 'violet',
  },
  {
    icon: Activity,
    number: '03',
    title: '24-hour elasticity lab',
    text: 'Simulate hourly demand, instance capacity, scale-up delay, over-provisioning and SLA risk.',
    accent: 'cyan',
  },
  {
    icon: Database,
    number: '04',
    title: 'Persistent scenario library',
    text: 'Save workload assumptions in PostgreSQL and reopen or share scenarios whenever you need them.',
    accent: 'emerald',
  },
  {
    icon: Network,
    number: '05',
    title: 'Deployment strategy advisor',
    text: 'Compare Public, Private, Hybrid and Community deployment based on data residency and control.',
    accent: 'amber',
  },
  {
    icon: ShieldCheck,
    number: '06',
    title: 'Explainable decisions',
    text: 'See the rules, formulas and simulation assumptions behind every recommendation and estimate.',
    accent: 'rose',
  },
];

const traffic = [
  18, 14, 12, 10, 13, 22, 38, 58, 72, 83, 76, 64,
  58, 68, 88, 96, 82, 70, 61, 54, 45, 35, 27, 20,
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-white text-slate-900">
      <Navbar />

      <section className="relative isolate bg-[radial-gradient(ellipse_at_78%_20%,rgba(59,130,246,.13),transparent_32%),linear-gradient(180deg,#ffffff_0%,#f7faff_100%)]">
        <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-blue-100/60 blur-3xl" />
        <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-indigo-100/60 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:py-20 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:py-28">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 shadow-sm">
              <Sparkles size={14} />
              Cloud planning, backed by transparent logic
            </div>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-tight text-[#10213e] sm:text-5xl lg:text-[62px]">
              Make better
              <span className="block bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                cloud decisions.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Plan your workload, find the right cloud model, compare realistic
              costs and test how your application handles traffic spikes—all
              in one decision workspace.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition hover:-translate-y-0.5 hover:bg-blue-700"
              >
                Open CloudWise console <ArrowRight size={17} />
              </Link>

              <a
                href="#capabilities"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
              >
                Explore capabilities
              </a>
            </div>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck size={15} className="text-emerald-600" />
                Simulated pricing
              </span>
              <span className="inline-flex items-center gap-2">
                <Database size={15} className="text-blue-600" />
                Saved with PostgreSQL
              </span>
              <span className="inline-flex items-center gap-2">
                <Zap size={15} className="text-amber-500" />
                Instant model updates
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[540px]">
            <div className="absolute -inset-5 rounded-[34px] bg-gradient-to-br from-blue-200/60 via-indigo-100/50 to-cyan-100/60 blur-2xl" />

            <div className="relative rounded-[28px] border border-slate-200/90 bg-white p-5 shadow-[0_28px_80px_rgba(25,55,105,.14)] sm:p-7">
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/20">
                    <Cloud size={21} />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">
                      CloudWise analytics
                    </p>
                    <h2 className="mt-0.5 text-base font-extrabold text-[#10213e]">
                      Workload intelligence
                    </h2>
                  </div>
                </div>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-700">
                  Model preview
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 py-5">
                <div className="rounded-2xl bg-slate-50 p-3.5">
                  <p className="text-[10px] font-medium text-slate-500">Cost models</p>
                  <p className="mt-1 text-2xl font-extrabold text-[#10213e]">05</p>
                  <p className="mt-1 text-[9px] text-slate-400">Compared</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3.5">
                  <p className="text-[10px] font-medium text-slate-500">Traffic window</p>
                  <p className="mt-1 text-2xl font-extrabold text-[#10213e]">24h</p>
                  <p className="mt-1 text-[9px] text-slate-400">Hourly model</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3.5">
                  <p className="text-[10px] font-medium text-slate-500">Target load</p>
                  <p className="mt-1 text-2xl font-extrabold text-[#10213e]">70%</p>
                  <p className="mt-1 text-[9px] text-slate-400">Utilisation</p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white p-4">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      Illustrative traffic pattern
                    </p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      Requests per second · 24 hourly points
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-blue-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                    Demand
                  </span>
                </div>

                <div className="flex h-32 items-end gap-1.5">
                  {traffic.map((height, index) => (
                    <div key={index} className="group relative flex h-full flex-1 items-end">
                      <div
                        className={`w-full rounded-t-[4px] transition-all ${
                          height === 96
                            ? 'bg-gradient-to-t from-indigo-600 to-cyan-400'
                            : 'bg-blue-500/75 group-hover:bg-blue-600'
                        }`}
                        style={{ height: `${height}%` }}
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-2 flex justify-between text-[9px] font-medium text-slate-400">
                  <span>12 AM</span>
                  <span>6 AM</span>
                  <span>12 PM</span>
                  <span>6 PM</span>
                  <span>11 PM</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl border border-blue-100 bg-blue-50/70 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-white text-blue-600">
                    <Gauge size={16} />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold text-slate-800">
                      Elasticity simulation
                    </p>
                    <p className="text-[9px] text-slate-500">
                      Capacity planning with scale-up delay
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-blue-700">
                  Explore <ArrowRight size={12} className="ml-1 inline" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="capabilities" className="bg-[#071225] py-20 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[.2em] text-blue-300">
                One platform · Six capabilities
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Cloud planning, with the full picture.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300">
                CloudWise connects architecture advice, financial estimates
                and capacity simulation so decisions are based on more than a
                single price number.
              </p>
            </div>

            <Link
              href="/dashboard"
              className="inline-flex w-fit items-center gap-2 rounded-xl border border-blue-400/30 bg-blue-500/10 px-4 py-3 text-xs font-bold text-blue-200 transition hover:bg-blue-500/20"
            >
              Go to your workspace <ArrowRight size={15} />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {capabilities.map(({ icon: Icon, number, title, text, accent }) => {
              const accentClass: Record<string, string> = {
                blue: 'border-blue-400/20 bg-blue-400/10 text-blue-300',
                violet: 'border-violet-400/20 bg-violet-400/10 text-violet-300',
                cyan: 'border-cyan-400/20 bg-cyan-400/10 text-cyan-300',
                emerald: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',
                amber: 'border-amber-400/20 bg-amber-400/10 text-amber-300',
                rose: 'border-rose-400/20 bg-rose-400/10 text-rose-300',
              };

              return (
                <article
                  key={number}
                  className="group rounded-2xl border border-slate-700/70 bg-gradient-to-br from-[#101f37] to-[#0b172a] p-6 transition duration-200 hover:-translate-y-1 hover:border-blue-400/40 hover:shadow-[0_18px_45px_rgba(0,0,0,.22)]"
                >
                  <div className="flex items-center justify-between">
                    <span className={`grid h-11 w-11 place-items-center rounded-xl border ${accentClass[accent]}`}>
                      <Icon size={20} />
                    </span>
                    <span className="text-xs font-bold tracking-widest text-slate-600">
                      {number}
                    </span>
                  </div>
                  <h3 className="mt-5 text-base font-bold text-white">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">{text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="about" className="bg-slate-50 py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-blue-600">
              Built for Cloud Hackathon 2026
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#10213e]">
              From workload inputs to actionable cloud insights.
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                <ShieldCheck size={20} />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Transparent educational simulation
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  All estimates use the fictional ABES Cloud rate card and
                  stated simulation assumptions. CloudWise does not provision
                  real cloud resources and no actual cloud charges are incurred.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
              <div>
                <p className="text-lg font-extrabold text-[#10213e]">5 models</p>
                <p className="mt-1 text-xs text-slate-500">Cost comparison</p>
              </div>
              <div>
                <p className="text-lg font-extrabold text-[#10213e]">24 hours</p>
                <p className="mt-1 text-xs text-slate-500">Traffic simulation</p>
              </div>
              <div>
                <p className="text-lg font-extrabold text-[#10213e]">Explainable</p>
                <p className="mt-1 text-xs text-slate-500">Rule-based decisions</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}