import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  Mail,
  MessageCircle,
  PhoneCall,
  Sparkles,
  TrainFront,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { ScreenId } from '../types';
import { ALIBAUG_RATE_TREND } from '../data/mockData';

interface Props {
  onNavigate: (s: ScreenId) => void;
  onNotify: (msg: string) => void;
  phoneMode: boolean;
}

export function Screen04Report({ onNavigate, onNotify, phoneMode }: Props) {
  const [dispatched, setDispatched] = React.useState(true);

  const catalysts = [
    {
      title: 'Atal Setu (MTHL) Connectivity',
      impact: 'High · Active',
      detail: 'Cuts South Mumbai → Alibaug belt travel time to ~75–110 mins.',
    },
    {
      title: 'Mandwa Ro-Ro Ferry Expansion',
      impact: 'High · Active',
      detail: 'Consistent weekend & NRI buyer inflow supporting ₹250–350/sqft bands.',
    },
    {
      title: 'Virar–Alibaug Multimodal Corridor',
      impact: 'Medium · Underway',
      detail: 'Long-term logistics & residential spillover across Pen–Alibaug.',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Live CRM Callback Toast Banner */}
      {dispatched && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-moss-600/30 bg-moss-100 px-4 py-3 text-xs">
          <div className="flex items-center gap-2.5 text-forest-950">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-moss-600 text-white">
              <PhoneCall className="h-3.5 w-3.5" />
            </div>
            <div>
              <p className="font-bold">Zoho CRM Callback Task Created (Engine B · &lt; 60s SLA)</p>
              <p className="text-[11px] text-forest-800">
                High-intent event logged: Dwell &gt; 30s on RW-ALI-204 + Research Report requested.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-moss-600">
            Tele-caller alerted
          </span>
        </div>
      )}

      {/* Brief Header */}
      <div className="rounded-2xl border border-linen-300 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ochre-100 px-2.5 py-0.5 text-[11px] font-semibold text-ochre-600">
              <Sparkles className="h-3.5 w-3.5" />
              Engine B · AI Micro-Market Brief
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-ink-900">
              Alibaug Corridor — 10-Year Land Intelligence Brief
            </h2>
            <p className="mt-1 text-xs text-ink-600">
              Generated from IGR Index-II registered deeds, annual eASR Ready Reckoner & Engine C buyer demand logs.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setDispatched(true);
                onNotify('Brief PDF sent via WhatsApp Business API template & email.');
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-moss-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-800"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Send on WhatsApp
            </button>
            <button
              type="button"
              onClick={() => onNotify('Brief emailed as watermarked PDF to buyer inbox.')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-linen-300 bg-white px-3.5 py-2 text-xs font-semibold text-ink-900 hover:bg-linen-50"
            >
              <Mail className="h-3.5 w-3.5" />
              Send Email
            </button>
          </div>
        </div>

        {/* KPI row */}
        <div className={`mt-5 grid gap-3 ${phoneMode ? 'grid-cols-2' : 'md:grid-cols-4'}`}>
          <div className="rounded-xl bg-linen-50 p-3.5 ring-1 ring-linen-200">
            <p className="text-[11px] text-ink-600">2026 IGR Median</p>
            <p className="font-display text-xl font-bold text-forest-900 tabular-nums">₹318 / sq.ft</p>
            <p className="text-[11px] font-semibold text-moss-600">+12.8% CAGR (10 yr)</p>
          </div>
          <div className="rounded-xl bg-linen-50 p-3.5 ring-1 ring-linen-200">
            <p className="text-[11px] text-ink-600">Ready Reckoner (ASR)</p>
            <p className="font-display text-xl font-bold text-ink-900 tabular-nums">₹142 / sq.ft</p>
            <p className="text-[11px] text-ink-400">Official April 2026 table</p>
          </div>
          <div className="rounded-xl bg-linen-50 p-3.5 ring-1 ring-linen-200">
            <p className="text-[11px] text-ink-600">Active Buyer Demand</p>
            <p className="font-display text-xl font-bold text-ink-900 tabular-nums">2,140</p>
            <p className="text-[11px] text-ink-400">Last 30 days (aggregate)</p>
          </div>
          <div className="rounded-xl bg-linen-50 p-3.5 ring-1 ring-linen-200">
            <p className="text-[11px] text-ink-600">Avg. Time to Close</p>
            <p className="font-display text-xl font-bold text-ink-900 tabular-nums">52 days</p>
            <p className="text-[11px] text-ink-400">Verified Green-badge lots</p>
          </div>
        </div>
      </div>

      {/* Chart + Catalysts */}
      <div className={`grid gap-4 ${phoneMode ? 'grid-cols-1' : 'lg:grid-cols-12'}`}>
        <div className={`rounded-2xl border border-linen-300 bg-white p-5 ${phoneMode ? '' : 'lg:col-span-7'}`}>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="font-display text-sm font-bold text-ink-900">
                10-Year Rate Trend (₹ / sq.ft)
              </h3>
              <p className="text-[11px] text-ink-600">
                IGR Index-II Registered Median vs Ready Reckoner Floor
              </p>
            </div>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ALIBAUG_RATE_TREND} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="igrFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#133A2A" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#133A2A" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="rrFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B86B14" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#B86B14" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E1D7" />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#4A544E' }} />
                <YAxis tick={{ fontSize: 11, fill: '#4A544E' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #E0DAD0',
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="igrMedian"
                  name="IGR Index-II Median"
                  stroke="#133A2A"
                  strokeWidth={2.5}
                  fill="url(#igrFill)"
                />
                <Area
                  type="monotone"
                  dataKey="readyReckoner"
                  name="Ready Reckoner (ASR)"
                  stroke="#B86B14"
                  strokeWidth={2}
                  fill="url(#rrFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={`space-y-4 ${phoneMode ? '' : 'lg:col-span-5'}`}>
          <div className="rounded-2xl border border-linen-300 bg-white p-5">
            <h3 className="mb-3 inline-flex items-center gap-1.5 font-display text-sm font-bold text-ink-900">
              <TrainFront className="h-4 w-4 text-forest-900" />
              Infrastructure Catalysts
            </h3>
            <div className="space-y-3">
              {catalysts.map((c) => (
                <div key={c.title} className="rounded-xl border border-linen-200 bg-linen-50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-ink-900">{c.title}</span>
                    <span className="rounded bg-moss-100 px-2 py-0.5 text-[10px] font-semibold text-moss-600">
                      {c.impact}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-ink-600">{c.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-forest-900/20 bg-forest-900 p-4 text-white">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              Included Offer
            </p>
            <h4 className="mt-1 font-display text-base font-bold">
              Turn RW-ALI-204 into a turnkey farmhouse
            </h4>
            <p className="mt-1 text-xs text-emerald-100/80">
              Explore Solo vs 3-way Co-own pricing and partner bank loan eligibility up to ₹5 Cr.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('farmhouse')}
              className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-forest-900 hover:bg-emerald-50"
            >
              Open Farmhouse Builder
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Indicative Disclaimer */}
      <div className="flex items-start gap-2 rounded-xl border border-ochre-600/25 bg-ochre-100/60 px-4 py-3 text-[11px] text-ochre-600">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <strong>Indicative Only (IN-05):</strong> All rate trends and forward estimates in this AI
          micro-market report are derived from historical IGR Index-II and Ready Reckoner data. They are
          indicative only and do not constitute a promised return or investment guarantee.
        </p>
      </div>
    </div>
  );
}
