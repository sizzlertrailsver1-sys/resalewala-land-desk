import React from 'react';
import {
  Briefcase,
  CheckCircle2,
  FileDown,
  Lock,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import { CHONDHI_COMPARABLES } from '../data/mockData';

interface Props {
  onNotify: (msg: string) => void;
  phoneMode: boolean;
}

export function Screen07Seller({ onNotify, phoneMode }: Props) {
  const [village, setVillage] = React.useState('Chondhi');
  const [taluka, setTaluka] = React.useState('Alibaug');
  const [gatNo, setGatNo] = React.useState('142');
  const [askedRate, setAskedRate] = React.useState(200);
  const [brokerMode, setBrokerMode] = React.useState(false);
  const [brokerName, setBrokerName] = React.useState('Konkan Land Advisors · RERA A520000112');

  const bandLow = 250;
  const bandHigh = 350;
  const rrFloor = 142;
  const activeBuyers = 2140;

  const isBelowBand = askedRate < bandLow;
  const isAboveBand = askedRate > bandHigh;

  const maxScale = 420;
  const rrPct = (rrFloor / maxScale) * 100;
  const bandLeft = (bandLow / maxScale) * 100;
  const bandWidth = ((bandHigh - bandLow) / maxScale) * 100;
  const askedPct = Math.min(97, Math.max(3, (askedRate / maxScale) * 100));

  return (
    <div className="space-y-4">
      {/* Header + Lookup Form */}
      <div className="rounded-2xl border border-linen-300 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ochre-600">
              Engine C & CF-05 · Seller Demand & LandWorth
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink-900">
              Check My Land Rate — {village} Gat {gatNo}
            </h2>
            <p className="mt-1 text-xs text-ink-600">
              Aggregate corridor demand only (NF-20: buyer count shown when ≥ 20; zero buyer identities exposed).
            </p>
          </div>

          {/* Broker Mode Toggle */}
          <button
            type="button"
            onClick={() => setBrokerMode((b) => !b)}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
              brokerMode
                ? 'border-forest-900 bg-forest-900 text-white'
                : 'border-linen-300 bg-linen-50 text-ink-900 hover:border-forest-900/40'
            }`}
          >
            <Briefcase className="h-4 w-4" />
            Broker Mode: {brokerMode ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className={`mt-4 grid gap-3 ${phoneMode ? 'grid-cols-1' : 'sm:grid-cols-4'}`}>
          <div className="rounded-lg border border-linen-200 bg-linen-50 px-3 py-2">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">
              Village
            </label>
            <input
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              className="w-full bg-transparent text-xs font-bold text-ink-900 focus:outline-none"
            />
          </div>
          <div className="rounded-lg border border-linen-200 bg-linen-50 px-3 py-2">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">
              Taluka
            </label>
            <input
              value={taluka}
              onChange={(e) => setTaluka(e.target.value)}
              className="w-full bg-transparent text-xs font-bold text-ink-900 focus:outline-none"
            />
          </div>
          <div className="rounded-lg border border-linen-200 bg-linen-50 px-3 py-2">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">
              Gat / Survey No.
            </label>
            <input
              value={gatNo}
              onChange={(e) => setGatNo(e.target.value)}
              className="w-full bg-transparent font-mono text-xs font-bold text-ink-900 focus:outline-none"
            />
          </div>
          <div className="rounded-lg border border-linen-200 bg-linen-50 px-3 py-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">
                Your Expected Rate
              </label>
              <span className="font-mono text-xs font-bold text-forest-900 tabular-nums">
                ₹{askedRate}/sq.ft
              </span>
            </div>
            <input
              type="range"
              min={120}
              max={400}
              step={10}
              value={askedRate}
              onChange={(e) => setAskedRate(Number(e.target.value))}
              className="mt-1 h-1.5 w-full cursor-pointer accent-forest-900"
            />
          </div>
        </div>
      </div>

      {/* Live Demand Counter + Price Band Comparison */}
      <div className={`grid gap-4 ${phoneMode ? 'grid-cols-1' : 'lg:grid-cols-12'}`}>
        <div className={`rounded-2xl bg-forest-900 p-5 text-white ${phoneMode ? '' : 'lg:col-span-5'}`}>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              Live Corridor Demand
            </span>
            <Users className="h-4.5 w-4.5 text-emerald-300" />
          </div>
          <p className="mt-4 font-display text-5xl font-bold tabular-nums">
            {activeBuyers.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-sm text-emerald-100/85">
            active buyers searching <strong>{taluka}</strong> (last 30 days)
          </p>

          <div className="mt-5 rounded-xl bg-white/10 p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-emerald-100/80">Buyer willingness-to-pay</span>
              <span className="font-bold text-white tabular-nums">
                ₹{bandLow}–{bandHigh} / sq.ft
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-emerald-100/80">Ready Reckoner floor</span>
              <span className="font-semibold text-amber-200 tabular-nums">₹{rrFloor} / sq.ft</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-emerald-100/80">Confidence level</span>
              <span className="font-semibold text-emerald-300">High (5 recent comps)</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onNotify(
                `Verification started for ${village} Gat ${gatNo} — Exclusive mandate & BhuMe check queued.`
              )
            }
            className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-forest-900 hover:bg-emerald-50"
          >
            <ShieldCheck className="h-4 w-4" />
            Verify Parcel & Sign Exclusive Mandate
          </button>
        </div>

        <div className={`space-y-4 ${phoneMode ? '' : 'lg:col-span-7'}`}>
          {/* Visual Rate Band Comparison */}
          <div className="rounded-2xl border border-linen-300 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-ink-900">
                <TrendingUp className="h-4 w-4 text-moss-600" />
                Asked Rate vs Active Buyer Band
              </h3>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  isBelowBand
                    ? 'bg-moss-100 text-moss-600'
                    : isAboveBand
                    ? 'bg-terracotta-100 text-terracotta-600'
                    : 'bg-ochre-100 text-ochre-600'
                }`}
              >
                {isBelowBand
                  ? `₹${bandLow - askedRate}/sqft below band — fast-sell zone`
                  : isAboveBand
                  ? `₹${askedRate - bandHigh}/sqft above active band`
                  : 'Squarely inside active buyer band'}
              </span>
            </div>

            <div className="mt-8 pb-6">
              <div className="relative h-5 rounded-full bg-linen-200">
                {/* Active Buyer Band */}
                <div
                  style={{ left: `${bandLeft}%`, width: `${bandWidth}%` }}
                  className="absolute bottom-0 top-0 rounded-full bg-moss-600/30 ring-2 ring-moss-600"
                >
                  <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-bold text-moss-600 tabular-nums">
                    Buyer Band ₹{bandLow}–{bandHigh}
                  </span>
                </div>
                {/* Ready Reckoner */}
                <div
                  style={{ left: `${rrPct}%` }}
                  className="absolute -top-1 h-7 w-0.5 bg-ink-600"
                >
                  <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold text-ink-600 tabular-nums">
                    RR ₹{rrFloor}
                  </span>
                </div>
                {/* Asked Rate marker */}
                <div
                  style={{ left: `${askedPct}%` }}
                  className="absolute -top-2 h-9 w-3.5 -translate-x-1/2 rounded-full border-2 border-white bg-forest-900 shadow-lg"
                >
                  <span className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-forest-900 px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                    Asked ₹{askedRate}
                  </span>
                </div>
              </div>
            </div>

            {isBelowBand && (
              <p className="mt-4 rounded-xl bg-moss-100/60 px-3.5 py-2.5 text-xs text-forest-900">
                <strong>Pricing Insight:</strong> At ₹{askedRate}/sq.ft, your parcel sits below the
                ₹{bandLow}–{bandHigh} buyer band for {village} Gat {gatNo}. Verified listing can
                unlock stronger offers quickly.
              </p>
            )}
          </div>

          {/* LandWorth 5 Nearest Registered Sales */}
          <div className="rounded-2xl border border-linen-300 bg-white p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-ink-900">
                LandWorth: 5 Nearest Registered Sales (IGR Index-II)
              </h3>
              <span className="text-[11px] text-ink-400">Party names not stored</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-linen-200 text-[10px] uppercase tracking-wider text-ink-400">
                    <th className="pb-2">Village</th>
                    <th className="pb-2">Date</th>
                    <th className="pb-2">Area</th>
                    <th className="pb-2">Rate</th>
                    <th className="pb-2">Dist.</th>
                    <th className="pb-2">Road</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-linen-200 tabular-nums">
                  {CHONDHI_COMPARABLES.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2 font-semibold text-ink-900">{c.village}</td>
                      <td className="py-2 text-ink-600">{c.regDate}</td>
                      <td className="py-2 text-ink-600">{c.areaGuntha} guntha</td>
                      <td className="py-2 font-bold text-forest-900">₹{c.ratePerSqft}/sf</td>
                      <td className="py-2 text-ink-600">{c.distanceKm} km</td>
                      <td className="py-2 text-ink-600">{c.roadAccess}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Broker Mode Watermarked Teaser Preview */}
      {brokerMode && (
        <div className="watermark-pattern rounded-2xl border-2 border-forest-900/30 bg-white p-5 shadow-md">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-900 px-2.5 py-0.5 text-[10px] font-bold text-white">
                <Lock className="h-3 w-3" /> Client Identity Protected · Mandate #BRK-2026-441
              </span>
              <h3 className="mt-2 font-display text-lg font-bold text-ink-900">
                Watermarked Co-Broker Teaser PDF Preview
              </h3>
              <p className="mt-1 text-xs text-ink-600">
                Survey/Gat numbers & owner names stripped. Every page burns in the broker name and mandate ID.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onNotify(`Watermarked Teaser PDF generated for ${brokerName} (Mandate BRK-2026-441).`)
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-forest-900 px-4 py-2 text-xs font-bold text-white hover:bg-forest-800"
            >
              <FileDown className="h-4 w-4" />
              Export Teaser PDF
            </button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <input
              value={brokerName}
              onChange={(e) => setBrokerName(e.target.value)}
              className="flex-1 rounded-lg border border-linen-300 bg-white px-3 py-2 text-xs font-semibold text-ink-900"
            />
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-moss-600">
              <CheckCircle2 className="h-4 w-4" /> Anti-bypass lock active (90 days)
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
