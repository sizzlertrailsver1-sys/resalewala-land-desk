import React from 'react';
import {
  Activity,
  Clock,
  Database,
  Scale,
  ShieldCheck,
  Users,
  CheckCircle2,
} from 'lucide-react';
import { DESK_QUEUE, ENGINE_A_QUEUE } from '../data/mockData';
import { LitigationPill } from '../components/TrustBadge';

interface Props {
  onNotify: (msg: string) => void;
  phoneMode: boolean;
}

export function ScreenDesk({ onNotify, phoneMode }: Props) {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="rounded-2xl bg-forest-950 p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              Internal Operations · Land Desk (Modules M1–M14)
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold">
              Owner & Verification Command Center
            </h2>
            <p className="mt-1 text-xs text-emerald-100/75">
              PostgreSQL 16 (Mumbai ap-south-1) · Zoho CRM bi-directional sync · BullMQ Workers
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-200">
            <Activity className="h-3.5 w-3.5 text-emerald-400" />
            All 4 engines operational
          </span>
        </div>

        <div className={`mt-5 grid gap-3 ${phoneMode ? 'grid-cols-2' : 'md:grid-cols-4'}`}>
          <div className="rounded-xl bg-white/10 p-3.5">
            <p className="text-[11px] text-emerald-100/70">Active Leads (15m SLA)</p>
            <p className="font-display text-2xl font-bold tabular-nums">14</p>
            <p className="text-[11px] text-emerald-300">96% SLA compliance</p>
          </div>
          <div className="rounded-xl bg-white/10 p-3.5">
            <p className="text-[11px] text-emerald-100/70">Live Verified Listings</p>
            <p className="font-display text-2xl font-bold tabular-nums">152</p>
            <p className="text-[11px] text-emerald-300">Launch exit met</p>
          </div>
          <div className="rounded-xl bg-white/10 p-3.5">
            <p className="text-[11px] text-emerald-100/70">Weighted Pipeline</p>
            <p className="font-display text-2xl font-bold tabular-nums">₹64.2 Cr</p>
            <p className="text-[11px] text-amber-300">Est. fee ₹64.2 L (1%)</p>
          </div>
          <div className="rounded-xl bg-white/10 p-3.5">
            <p className="text-[11px] text-emerald-100/70">NDA Grants Active</p>
            <p className="font-display text-2xl font-bold tabular-nums">19</p>
            <p className="text-[11px] text-emerald-100/70">Auto-expire 30 days</p>
          </div>
        </div>
      </div>

      {/* Tables */}
      <div className={`grid gap-4 ${phoneMode ? 'grid-cols-1' : 'lg:grid-cols-12'}`}>
        <div className={`rounded-2xl border border-linen-300 bg-white p-4 ${phoneMode ? '' : 'lg:col-span-7'}`}>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-ink-900">
              <Users className="h-4 w-4 text-forest-900" />
              M1 Lead Inbox & Tele-Caller SLA Queue
            </h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-ochre-100 px-2 py-0.5 text-[10px] font-bold text-ochre-600">
              <Clock className="h-3 w-3" /> 15-min SLA
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-linen-200 text-[10px] uppercase tracking-wider text-ink-400">
                  <th className="pb-2">Lead</th>
                  <th className="pb-2">Corridor / Budget</th>
                  <th className="pb-2">Score</th>
                  <th className="pb-2">SLA</th>
                  <th className="pb-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-linen-200">
                {DESK_QUEUE.map((row) => (
                  <tr key={row.id}>
                    <td className="py-2.5">
                      <p className="font-bold text-ink-900">{row.lead}</p>
                      <p className="text-[10px] text-ink-400">{row.source}</p>
                    </td>
                    <td className="py-2.5 text-ink-600">
                      {row.corridor} · <strong className="text-ink-900">{row.budget}</strong>
                    </td>
                    <td className="py-2.5 tabular-nums">
                      <span className="rounded bg-moss-100 px-2 py-0.5 text-[10px] font-bold text-moss-600">
                        {row.score} · {row.band}
                      </span>
                    </td>
                    <td className="py-2.5 font-semibold text-ochre-600 tabular-nums">
                      {row.slaMinLeft}m left
                    </td>
                    <td className="py-2.5">
                      <button
                        type="button"
                        onClick={() => onNotify(`Click-to-call started for ${row.lead} · Logged to Zoho CRM.`)}
                        className="cursor-pointer rounded bg-forest-900 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-forest-800"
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

        <div className={`space-y-4 ${phoneMode ? '' : 'lg:col-span-5'}`}>
          <div className="rounded-2xl border border-linen-300 bg-white p-4">
            <h3 className="mb-3 inline-flex items-center gap-1.5 font-display text-sm font-bold text-ink-900">
              <Scale className="h-4 w-4 text-forest-900" />
              Engine A · BhuMe & eCourts Queue
            </h3>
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
                  <p className="mt-1 font-medium text-ink-900">{q.village}</p>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between text-[11px] text-ink-600">
                    <span>{q.bhume}</span>
                    <span>{q.parties} parties · {q.courts}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-linen-300 bg-white p-4 text-xs">
            <h3 className="mb-2 inline-flex items-center gap-1.5 font-display text-sm font-bold text-ink-900">
              <Database className="h-4 w-4 text-forest-900" />
              Architecture Posture (v0.4)
            </h3>
            <ul className="space-y-1.5 text-ink-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-moss-600" />
                93 tables · 16 schemas · PostGIS + pgvector + pg_trgm
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-moss-600" />
                Double-enforced CASL + Postgres RLS (floor price encrypted)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-moss-600" />
                India data residency (ap-south-1 Mumbai) · DPDP consent ledger
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
