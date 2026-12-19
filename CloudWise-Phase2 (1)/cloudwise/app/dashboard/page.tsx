
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Activity,
  Cloud,
  Database,
  Gauge,
  Layers3,
  Save,
  ShieldCheck,
  Users,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { CLOUD_CONFIG } from '@/config/cloud';

type Template = 'custom' | 'college' | 'food';

type WorkloadData = {
  template: Template;
  name: string;
  users: number;
  storageGb: number;
  dataOutGb: number;
  osControl: boolean;
  campusData: boolean;
  traffic: number[];
};

const STORAGE_KEY = 'cloudwise-workload';

const templates: Record<
  Exclude<Template, 'custom'>,
  {
    users: number;
    storage: number;
    dataOut: number;
    traffic: number[];
  }
> = {
  college: {
    users: 800,
    storage: 120,
    dataOut: 350,
    traffic: [
      18, 14, 12, 10, 13, 22, 38, 58,
      72, 83, 76, 64, 58, 68, 88, 96,
      82, 70, 61, 54, 45, 35, 27, 20,
    ],
  },

  food: {
    users: 1200,
    storage: 80,
    dataOut: 500,
    traffic: [
      12, 9, 7, 6, 8, 15, 28, 42,
      55, 62, 58, 51, 48, 57, 75, 92,
      100, 88, 70, 54, 42, 31, 23, 16,
    ],
  },
};

const defaultTraffic = templates.college.traffic;

function isValidWorkload(data: unknown): data is WorkloadData {
  if (!data || typeof data !== 'object') return false;

  const value = data as Record<string, unknown>;

  return (
    typeof value.name === 'string' &&
    ['college', 'food', 'custom'].includes(String(value.template)) &&
    typeof value.users === 'number' &&
    Number.isFinite(value.users) &&
    value.users >= 1 &&
    typeof value.storageGb === 'number' &&
    Number.isFinite(value.storageGb) &&
    value.storageGb >= 0 &&
    typeof value.dataOutGb === 'number' &&
    Number.isFinite(value.dataOutGb) &&
    value.dataOutGb >= 0 &&
    typeof value.osControl === 'boolean' &&
    typeof value.campusData === 'boolean' &&
    Array.isArray(value.traffic) &&
    value.traffic.length === 24 &&
    value.traffic.every(
      (item) =>
        typeof item === 'number' &&
        Number.isFinite(item) &&
        item >= 0 &&
        item <= 100000
    )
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
  const [traffic, setTraffic] = useState<number[]>(defaultTraffic);

  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [hydrated, setHydrated] = useState(false);

  // Restore saved workload after the page loads.
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);

      if (stored) {
        const parsed: unknown = JSON.parse(stored);

        if (isValidWorkload(parsed)) {
          setTemplate(parsed.template);
          setName(parsed.name);
          setUsers(parsed.users);
          setStorage(parsed.storageGb);
          setDataOut(parsed.dataOutGb);
          setOsControl(parsed.osControl);
          setCampusData(parsed.campusData);
          setTraffic(parsed.traffic);
          setSaved(true);
        }
      }
    } catch (error) {
      console.error('Could not restore workload:', error);
      setSaveError('Saved workload could not be restored.');
    } finally {
      setHydrated(true);
    }
  }, []);

  const peak = Math.max(...traffic);

  const peakInstances = Math.max(
    CLOUD_CONFIG.minimumInstances,
    Math.ceil(
      peak /
        (CLOUD_CONFIG.rates.vmLarge.capacityRps *
          CLOUD_CONFIG.targetUtilisation)
    )
  );

  const hours = useMemo(
    () =>
      traffic.map((rps, hour) => ({
        hour: `${String(hour).padStart(2, '0')}:00`,
        rps,
      })),
    [traffic]
  );

  const applyTemplate = (value: Template) => {
    setTemplate(value);
    setSaved(false);
    setSaveError('');

    if (value !== 'custom') {
      const item = templates[value];

      setUsers(item.users);
      setStorage(item.storage);
      setDataOut(item.dataOut);
      setTraffic([...item.traffic]);

      setName(
        value === 'college' ? 'College ERP' : 'Food Delivery'
      );
    } else {
      setName('My workload');
    }
  };

  const saveWorkload = () => {
    const payload: WorkloadData = {
      template,
      name,
      users,
      storageGb: storage,
      dataOutGb: dataOut,
      osControl,
      campusData,
      traffic,
    };

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(payload)
      );

      setSaved(true);
      setSaveError('');
    } catch (error) {
      console.error('Could not save workload:', error);
      setSaved(false);
      setSaveError(
        'Unable to save. Check your browser storage settings.'
      );
    }
  };

  const resetWorkload = () => {
    setTemplate('college');
    setName('College ERP');
    setUsers(800);
    setStorage(120);
    setDataOut(350);
    setOsControl(false);
    setCampusData(true);
    setTraffic([...defaultTraffic]);
    setSaved(false);
    setSaveError('');

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Could not reset saved workload:', error);
    }
  };

  const updateTraffic = (index: number, value: number) => {
    setTraffic((old) =>
      old.map((item, i) =>
        i === index
          ? Math.max(0, Math.min(100000, value))
          : item
      )
    );

    setSaved(false);
  };

  return (
    <main className="min-h-screen bg-[#f6f8fc] text-[#172b4d]">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-2 font-bold">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-white">
              <Cloud size={21} />
            </span>
            <span className="text-lg">CloudWise</span>
          </Link>

          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-slate-500 sm:inline">
              Workload planner
            </span>

            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 font-semibold hover:bg-slate-50"
            >
              <ArrowLeft size={15} /> Home
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 lg:py-10">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-blue-600">
              Cloud planning workspace / Step 01
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Define your workload
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Enter your application's expected usage. CloudWise will use
              these inputs for its service recommendation, cost estimate
              and scaling simulation.
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
            <ShieldCheck size={15} />
            Simulated pricing · No real charges
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.45fr_.75fr]">
          <section className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
                  <Layers3 size={20} />
                </span>

                <div>
                  <h2 className="font-bold">Workload details</h2>
                  <p className="text-xs text-slate-500">
                    Start with a template or enter your own values.
                  </p>
                </div>
              </div>

              <label className="mb-2 block text-sm font-semibold">
                Workload template
              </label>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {[
                  ['college', 'College ERP', '800 student users'],
                  ['food', 'Food delivery', '1,200 users'],
                  ['custom', 'Custom workload', 'Enter your values'],
                ].map(([value, label, sub]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => applyTemplate(value as Template)}
                    className={`rounded-xl border p-3 text-left transition ${
                      template === value
                        ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500'
                        : 'border-slate-200 hover:border-blue-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="block text-sm font-bold">{label}</span>
                    <span className="mt-1 block text-xs text-slate-500">
                      {sub}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Workload name
                  </label>
                  <input
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSaved(false);
                    }}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    placeholder="e.g. College ERP"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Expected users
                  </label>
                  <div className="relative">
                    <Users size={16} className="absolute left-3 top-3 text-slate-400" />
                    <input
                      type="number"
                      min="1"
                      value={users}
                      onChange={(e) => {
                        setUsers(Math.max(1, Number(e.target.value)));
                        setSaved(false);
                      }}
                      className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Storage required (GB)
                  </label>
                  <div className="relative">
                    <Database size={16} className="absolute left-3 top-3 text-slate-400" />
                    <input
                      type="number"
                      min="0"
                      value={storage}
                      onChange={(e) => {
                        setStorage(Math.max(0, Number(e.target.value)));
                        setSaved(false);
                      }}
                      className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Monthly data-out (GB)
                  </label>
                  <div className="relative">
                    <Activity size={16} className="absolute left-3 top-3 text-slate-400" />
                    <input
                      type="number"
                      min="0"
                      value={dataOut}
                      onChange={(e) => {
                        setDataOut(Math.max(0, Number(e.target.value)));
                        setSaved(false);
                      }}
                      className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-3 rounded-xl bg-slate-50 p-4">
                <label className="flex cursor-pointer items-start gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={osControl}
                    onChange={(e) => {
                      setOsControl(e.target.checked);
                      setSaved(false);
                    }}
                    className="mt-0.5 h-4 w-4 accent-blue-600"
                  />
                  <span>
                    <b>OS-level control required</b>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      The workload needs direct control over the operating system.
                    </span>
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={campusData}
                    onChange={(e) => {
                      setCampusData(e.target.checked);
                      setSaved(false);
                    }}
                    className="mt-0.5 h-4 w-4 accent-blue-600"
                  />
                  <span>
                    <b>Data must stay on campus</b>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      Some or all data must remain within campus infrastructure.
                    </span>
                  </span>
                </label>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-bold">24-hour traffic curve</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Requests per second for each hour. Adjust the values to match your workload.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setTraffic([...defaultTraffic]);
                    setSaved(false);
                  }}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <RotateCcw size={13} className="mr-1 inline" />
                  Reset curve
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl bg-blue-50 p-3">
                  <p className="text-xs text-blue-700">Peak traffic</p>
                  <p className="mt-1 text-xl font-bold">
                    {peak} <span className="text-xs font-medium">req/s</span>
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Peak VM Large</p>
                  <p className="mt-1 text-xl font-bold">
                    {peakInstances}{' '}
                    <span className="text-xs font-medium">instances</span>
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Hours defined</p>
                  <p className="mt-1 text-xl font-bold">24</p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Target utilisation</p>
                  <p className="mt-1 text-xl font-bold">70%</p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-3 lg:grid-cols-4">
                {hours.map((item, index) => (
                  <label
                    key={item.hour}
                    className="flex items-center gap-2 text-xs"
                  >
                    <span className="w-11 shrink-0 font-medium text-slate-500">
                      {item.hour}
                    </span>

                    <input
                      aria-label={`Requests per second at ${item.hour}`}
                      type="number"
                      min="0"
                      max="100000"
                      value={traffic[index]}
                      onChange={(e) =>
                        updateTraffic(index, Number(e.target.value))
                      }
                      className="min-w-0 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm outline-none focus:border-blue-500"
                    />
                  </label>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="text-xs">
                  {saved && (
                    <span className="flex items-center gap-1 font-semibold text-emerald-700">
                      <CheckCircle2 size={14} />
                      Workload saved successfully
                    </span>
                  )}

                  {!saved && (
                    <span className="text-slate-500">
                      {hydrated
                        ? 'Save your workload to keep it after browser refresh.'
                        : 'Loading saved workload...'}
                    </span>
                  )}

                  {saveError && (
                    <p className="mt-1 text-red-600">{saveError}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={saveWorkload}
                  disabled={!hydrated}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {saved ? 'Workload inputs saved' : 'Save workload inputs'}
                  <Save size={16} />
                </button>
              </div>
            </div>
          </section>

          <aside className="space-y-5">
            <div className="rounded-2xl bg-[#102b55] p-5 text-white shadow-lg">
              <div className="flex items-center gap-2 text-blue-200">
                <Gauge size={17} />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Workload snapshot
                </span>
              </div>

              <h2 className="mt-4 text-xl font-bold">
                {name || 'Untitled workload'}
              </h2>

              <p className="mt-1 text-sm text-blue-100/75">
                Live summary of your current inputs.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {[
                  ['Users', users.toLocaleString('en-IN')],
                  ['Storage', `${storage} GB`],
                  ['Data out', `${dataOut} GB`],
                  ['Peak', `${peak} req/s`],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-white/10 p-3">
                    <p className="text-xs text-blue-100/70">{label}</p>
                    <p className="mt-1 text-lg font-bold">{value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 border-t border-white/15 pt-4 text-xs text-blue-100/80">
                <p>
                  OS control:{' '}
                  <b className="text-white">
                    {osControl ? 'Required' : 'Not required'}
                  </b>
                </p>

                <p className="mt-2">
                  Campus data:{' '}
                  <b className="text-white">
                    {campusData ? 'Required' : 'Not required'}
                  </b>
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-bold">System parameters</h3>
              <p className="mt-1 text-xs text-slate-500">
                Fixed by the Cloud Hackathon problem statement.
              </p>

              <dl className="mt-4 space-y-3 text-sm">
                {[
                  ['Target utilisation', '70%'],
                  ['Minimum instances', '1 per hour'],
                  ['Scale-up delay', '1 hour'],
                  ['Billing month', '720 hours'],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-3 border-b border-slate-100 pb-2"
                  >
                    <dt className="text-slate-500">{label}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 text-xs leading-5 text-blue-900">
              <b>CloudWise:</b> Workload information is saved locally in
              your browser. Recommendation and cost calculations will use
              these saved inputs in the next modules.
            </div>

            <button
              type="button"
              onClick={resetWorkload}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw size={15} />
              Reset all workload inputs
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}