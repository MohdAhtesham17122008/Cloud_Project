import { ArrowRight, BarChart3, CloudCog, Gauge, ShieldCheck, Sparkles } from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';

const features = [
  { icon: CloudCog, title: 'Smart cloud recommendations', text: 'Understand which service and deployment model best fits your workload.' },
  { icon: BarChart3, title: 'Transparent cost comparison', text: 'Compare IaaS, reserved IaaS, PaaS, SaaS and on-premise costs.' },
  { icon: Gauge, title: 'Elastic scaling simulator', text: 'Explore hourly instance demand, scale-up delay and SLA risk.' },
];

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <section className="relative overflow-hidden bg-white">
        <div className="pointer-events-none absolute -right-32 -top-36 h-96 w-96 rounded-full bg-blue-100/70 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-[1.1fr_.9fr] lg:px-8 lg:py-28">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"><Sparkles size={14} /> A smarter way to plan your cloud</div>
            <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight text-navy sm:text-5xl lg:text-6xl">Make confident <span className="text-blue-600">cloud decisions.</span></h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">Estimate cloud costs, choose the right service model, and understand how your workload scales — all in one place.</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a href="#how-it-works" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700">Explore CloudWise <ArrowRight size={17} /></a>
              <span className="inline-flex items-center gap-2 px-2 py-3 text-sm text-slate-500"><ShieldCheck size={17} className="text-emerald-600" /> Simulated pricing · No real charges</span>
            </div>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-soft sm:p-7">
            <div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Cloud overview</p><h2 className="mt-1 text-xl font-bold text-navy">Workload insights</h2></div><span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Preview</span></div>
            <div className="mt-7 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white p-4"><p className="text-xs text-slate-500">Cost models</p><p className="mt-2 text-3xl font-bold text-navy">05</p><p className="mt-1 text-xs text-slate-400">Compare options</p></div>
              <div className="rounded-2xl bg-white p-4"><p className="text-xs text-slate-500">Traffic window</p><p className="mt-2 text-3xl font-bold text-navy">24h</p><p className="mt-1 text-xs text-slate-400">Hourly simulation</p></div>
            </div>
            <div className="mt-4 rounded-2xl bg-white p-4">
              <div className="mb-4 flex items-center justify-between"><span className="text-sm font-semibold text-slate-700">Illustrative traffic pattern</span><span className="text-xs text-slate-400">Requests / sec</span></div>
              <div className="flex h-28 items-end gap-1.5">{[18,14,12,10,13,22,38,58,72,83,76,64,58,68,88,96,82,70,61,54,45,35,27,20].map((height, i) => <div key={i} className="flex-1 rounded-t-sm bg-blue-500/80" style={{ height: `${height}%` }} />)}</div>
              <div className="mt-2 flex justify-between text-[10px] text-slate-400"><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span><span>11 PM</span></div>
            </div>
          </div>
        </div>
      </section>
      <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="max-w-xl"><p className="text-xs font-bold uppercase tracking-widest text-blue-600">What you can do</p><h2 className="mt-3 text-3xl font-bold tracking-tight text-navy">Cloud planning, made clearer.</h2><p className="mt-3 leading-7 text-slate-600">A guided workspace to evaluate your workload before choosing where and how to run it.</p></div>
        <div className="mt-9 grid gap-5 md:grid-cols-3">{features.map(({ icon: Icon, title, text }) => <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Icon size={22} /></span><h3 className="mt-5 font-bold text-navy">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{text}</p></article>)}</div>
      </section>
      <section id="about" className="border-y border-blue-100 bg-blue-50/60"><div className="mx-auto max-w-7xl px-5 py-12 text-center lg:px-8"><p className="text-sm font-semibold text-blue-700">Built for the Cloud Hackathon 2026</p><h2 className="mt-2 text-2xl font-bold text-navy">From workload inputs to actionable cloud insights.</h2><p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600">All prices are based on the fictional ABES Cloud rate card and are simulations only. No actual cloud charges are incurred.</p></div></section>
      <Footer />
    </main>
  );
}
