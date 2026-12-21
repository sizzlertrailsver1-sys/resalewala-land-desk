import React from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  Compass,
  Database,
  LayoutDashboard,
  Scale,
  ShieldCheck,
  Users,
  ArrowLeft,
} from 'lucide-react';
import { DESK_QUEUE, ENGINE_A_QUEUE } from '../data/mockData';
import { LitigationPill } from '../components/TrustBadge';
import { PortalId } from '../utils/router';

interface Props {
  onSwitchPortal: (p: PortalId) => void;
  onNotify: (msg: string) => void;
}

export function LandDeskApp({ onSwitchPortal, onNotify }: Props) {
  const [tab, setTab] = React.useState<'overview' | 'inbox' | 'legal' | 'security'>('overview');

  return (
    <div className="flex min-h-screen bg-linen-100">
      {/* Standalone Internal Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col bg-forest-950 text-white md:flex">
        <div className="flex items-center gap-2.5 border-b border-white/10 px-5 py-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
            <Compass className="h-4.5 w-4.5 text-emerald-300" />
          </div>
          <div>
            <p className="font-display text-sm font-bold leading-none">Land Desk</p>
            <p className="mt-0.5 text-[10px] text-emerald-200/70">desk.resalewala.com</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3 text-xs font-semibold">
          {(
            [
              ['overview', 'Overview', LayoutDashboard],
              ['inbox', 'Lead Inbox & SLA', Users],
              ['legal', 'Verification Queue', Scale],
              ['security', 'Data & Security', Database],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition ${
                tab === id
                  ? 'bg-white/15 text-white'
                  : 'text-emerald-100/70 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={() => onSwitchPortal('buyers')}
            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to resalewala.com
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1">
        <header className="flex items-center justify-between border-b border-linen-300 bg-white px-6 py-4">
          <div>
            <h1 className="font-display text-lg font-bold text-ink-900">
              Operations & Verification Workspace
            </h1>
            <p className="text-xs text-ink-600">
              Zoho CRM synced · Mumbai (ap-south-1) · Real-time SLA tracking
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-moss-100 px-3 py-1 text-xs font-semibold text-moss-600">
              <Activity className="h-3.5 w-3.5" /> Systems healthy
            </span>
            <button
              type="button"
              onClick={() => onSwitchPortal('buyers')}
              className="cursor-pointer rounded-lg border border-linen-300 px-3 py-1.5 text-xs font-semibold text-ink-600 md:hidden"
            >
              Public Site
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-6xl space-y-6 p-6">
          {/* KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-linen-300 bg-white p-4">
              <p className="text-xs text-ink-600">Active Enquiries</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink-900 tabular-nums">14</p>
              <p className="text-[11px] font-semibold text-moss-600">96% within 15m SLA</p>
            </div>
            <div className="rounded-2xl border border-linen-300 bg-white p-4">
              <p className="text-xs text-ink-600">Verified Listings Live</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink-900 tabular-nums">152</p>
              <p className="text-[11px] text-ink-400">Konkan & Tier 2–3 MH</p>
            </div>
            <div className="rounded-2xl border border-linen-300 bg-white p-4">
              <p className="text-xs text-ink-600">Weighted Pipeline</p>
              <p className="mt-1 font-display text-2xl font-bold text-forest-900 tabular-nums">
                ₹64.2 Cr
              </p>
              <p className="text-[11px] text-ochre-600">Est. fee ₹64.2 L (1%)</p>
            </div>
            <div className="rounded-2xl border border-linen-300 bg-white p-4">
              <p className="text-xs text-ink-600">Active NDA Grants</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink-900 tabular-nums">19</p>
              <p className="text-[11px] text-ink-400">Auto-expire in 30 days</p>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {(tab === 'overview' || tab === 'inbox') && (
              <div
                className={`rounded-2xl border border-linen-300 bg-white p-5 ${
                  tab === 'inbox' ? 'lg:col-span-12' : 'lg:col-span-7'
                }`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-ink-900">
                    <Users className="h-4 w-4 text-forest-900" /> Lead Inbox & Callback SLA
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-ochre-100 px-2.5 py-0.5 text-[10px] font-bold text-ochre-600">
                    <Clock className="h-3 w-3" /> 15-min SLA
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-linen-200 text-[10px] uppercase tracking-wider text-ink-400">
                        <th className="pb-2">Lead</th>
                        <th className="pb-2">Requirement</th>
                        <th className="pb-2">Score</th>
                        <th className="pb-2">SLA</th>
                        <th className="pb-2">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-linen-200">
                      {DESK_QUEUE.map((row) => (
                        <tr key={row.id}>
                          <td className="py-3">
                            <p className="font-bold text-ink-900">{row.lead}</p>
                            <p className="text-[10px] text-ink-400">{row.source}</p>
                          </td>
                          <td className="py-3 text-ink-600">
                            {row.corridor} · <strong className="text-ink-900">{row.budget}</strong>
                          </td>
                          <td className="py-3">
                            <span className="rounded bg-moss-100 px-2 py-0.5 text-[10px] font-bold text-moss-600 tabular-nums">
                              {row.score} · {row.band}
                            </span>
                          </td>
                          <td className="py-3 font-semibold text-ochre-600 tabular-nums">
                            {row.slaMinLeft}m left
                          </td>
                          <td className="py-3">
                            <button
                              type="button"
                              onClick={() => onNotify(`Dialing ${row.lead} · Call recorded to Zoho CRM.`)}
                              className="cursor-pointer rounded-lg bg-forest-900 px-3 py-1 text-[10px] font-semibold text-white hover:bg-forest-800"
                            >
                              Call
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {(tab === 'overview' || tab === 'legal' || tab === 'security') && (
              <div
                className={`space-y-4 ${
                  tab === 'overview' ? 'lg:col-span-5' : 'lg:col-span-12'
                }`}
              >
                {(tab === 'overview' || tab === 'legal') && (
                  <div className="rounded-2xl border border-linen-300 bg-white p-5">
                    <h2 className="mb-3 inline-flex items-center gap-1.5 font-display text-sm font-bold text-ink-900">
                      <Scale className="h-4 w-4 text-forest-900" /> BhuMe & Court Check Queue
                    </h2>
                    <div className="space-y-2.5">
                      {ENGINE_A_QUEUE.map((q) => (
                        <div
                          key={q.parcel}
                          className="rounded-xl border border-linen-200 bg-linen-50/70 p-3 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono font-bold text-forest-900">{q.parcel}</span>
                            <LitigationPill badge={q.badge} compact />
                          </div>
                          <p className="mt-1 font-semibold text-ink-900">{q.village}</p>
                          <div className="mt-1 flex justify-between text-[11px] text-ink-600">
                            <span>{q.bhume}</span>
                            <span>{q.parties} parties · {q.courts}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(tab === 'overview' || tab === 'security') && (
                  <div className="rounded-2xl border border-linen-300 bg-white p-5 text-xs">
                    <h2 className="mb-2.5 inline-flex items-center gap-1.5 font-display text-sm font-bold text-ink-900">
                      <ShieldCheck className="h-4 w-4 text-forest-900" /> Compliance & Data Posture
                    </h2>
                    <ul className="space-y-2 text-ink-600">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-moss-600" />
                        India data residency (AWS Mumbai ap-south-1)
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-moss-600" />
                        Row-level security & encrypted floor prices
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-moss-600" />
                        8-year immutable audit log & DPDP consent ledger
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
