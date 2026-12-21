import React from 'react';
import {
  CheckCircle2,
  Home,
  IndianRupee,
  KeyRound,
  Users,
  FileSignature,
  HardHat,
  Stamp,
  AlertCircle,
} from 'lucide-react';
import { FARMHOUSE_PACKAGES, formatINR } from '../data/mockData';

interface Props {
  onNotify: (msg: string) => void;
  phoneMode: boolean;
}

export function Screen05Farmhouse({ onNotify, phoneMode }: Props) {
  const [mode, setMode] = React.useState<'solo' | 'coown'>('coown');
  const [ways, setWays] = React.useState(3);
  const [selectedPkgId, setSelectedPkgId] = React.useState(FARMHOUSE_PACKAGES[1].id);
  const [incomeLakh, setIncomeLakh] = React.useState(4.5);
  const [existingEmiK, setExistingEmiK] = React.useState(35);
  const [tenureYears, setTenureYears] = React.useState(15);
  const [bankConsent, setBankConsent] = React.useState(false);

  const pkg = FARMHOUSE_PACKAGES.find((p) => p.id === selectedPkgId) || FARMHOUSE_PACKAGES[0];
  const landCostLakh = 218; // RW-ALI-204 ₹2.18 Cr
  const buildMidLakh = (pkg.costLowLakh + pkg.costHighLakh) / 2;
  const totalLakh = landCostLakh + buildMidLakh;
  const divisor = mode === 'solo' ? 1 : ways;
  const perBuyerLakh = totalLakh / divisor;

  // Indicative Loan Estimator (up to ₹5 Cr / 500 L)
  const monthlyRate = 0.089 / 12;
  const months = tenureYears * 12;
  const maxEmi = Math.max(0, incomeLakh * 100000 * 0.45 - existingEmiK * 1000);
  const maxLoanRaw =
    maxEmi > 0 ? (maxEmi * (1 - Math.pow(1 + monthlyRate, -months))) / monthlyRate : 0;
  const eligibleLakh = Math.min(500, Math.round(maxLoanRaw / 100000));
  const targetLoanLakh = Math.min(eligibleLakh, Math.round(perBuyerLakh * 0.65));
  const emiDisplay = Math.round(
    (targetLoanLakh * 100000 * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months))
  );

  const steps = [
    { label: 'Registration', desc: '7/12 sale deed & Ferfar mutation filed', icon: Stamp, done: true },
    { label: 'Approvals', desc: 'NA order, Gram Panchayat / TP plan', icon: FileSignature, done: true },
    { label: 'Build', desc: `${pkg.buildMonths}-mo turnkey construction & milestones`, icon: HardHat, done: false },
    { label: 'Keys', desc: 'Handover, solar, landscaping & snag check', icon: KeyRound, done: false },
  ];

  return (
    <div className="space-y-4">
      {/* Header & Solo vs Co-Own Toggle */}
      <div className="rounded-2xl border border-linen-300 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-moss-600">
              M17 & M18 · Turnkey Farmhouse & Co-Ownership
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink-900">
              Turn RW-ALI-204 into a ready Konkan farmhouse
            </h2>
            <p className="mt-1 text-xs text-ink-600">
              Chondhi, Alibaug · 2.0 acres (87,120 sq.ft) · Base land cost ₹2.18 Cr
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <div className="flex items-center rounded-xl border border-linen-300 bg-linen-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setMode('solo')}
                className={`cursor-pointer rounded-lg px-3.5 py-1.5 transition ${
                  mode === 'solo'
                    ? 'bg-forest-900 text-white shadow-xs'
                    : 'text-ink-600 hover:text-ink-900'
                }`}
              >
                Solo Owner
              </button>
              <button
                type="button"
                onClick={() => setMode('coown')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 transition ${
                  mode === 'coown'
                    ? 'bg-forest-900 text-white shadow-xs'
                    : 'text-ink-600 hover:text-ink-900'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                Co-Own ({ways}-way)
              </button>
            </div>
            {mode === 'coown' && (
              <div className="flex items-center gap-2 text-[11px] font-semibold text-ink-600">
                <span>Split ways:</span>
                {[2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setWays(n)}
                    className={`h-6 w-6 cursor-pointer rounded-md border text-[11px] transition ${
                      ways === n
                        ? 'border-forest-900 bg-forest-900 text-white'
                        : 'border-linen-300 bg-white text-ink-600'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Share Summary Strip */}
        <div className={`mt-5 grid gap-3 ${phoneMode ? 'grid-cols-2' : 'md:grid-cols-4'}`}>
          <div className="rounded-xl bg-linen-50 p-3.5 ring-1 ring-linen-200">
            <p className="text-[11px] text-ink-600">Your Area Share</p>
            <p className="font-display text-xl font-bold text-ink-900 tabular-nums">
              {(2 / divisor).toFixed(2)} acres
            </p>
            <p className="text-[11px] text-ink-400 tabular-nums">
              {Math.round(80 / divisor)} guntha ({Math.round(100 / divisor)}%)
            </p>
          </div>
          <div className="rounded-xl bg-linen-50 p-3.5 ring-1 ring-linen-200">
            <p className="text-[11px] text-ink-600">Land Share</p>
            <p className="font-display text-xl font-bold text-ink-900 tabular-nums">
              {formatINR(landCostLakh / divisor)}
            </p>
            <p className="text-[11px] text-ink-400">From ₹2.18 Cr parcel</p>
          </div>
          <div className="rounded-xl bg-linen-50 p-3.5 ring-1 ring-linen-200">
            <p className="text-[11px] text-ink-600">Build Share ({pkg.builtUpSqft} sq.ft)</p>
            <p className="font-display text-xl font-bold text-ink-900 tabular-nums">
              {formatINR(buildMidLakh / divisor)}
            </p>
            <p className="text-[11px] text-ink-400">{pkg.buildMonths} mo timeline</p>
          </div>
          <div className="rounded-xl bg-forest-900 p-3.5 text-white">
            <p className="text-[11px] text-emerald-200">Total Per Buyer</p>
            <p className="font-display text-xl font-bold tabular-nums">{formatINR(perBuyerLakh)}</p>
            <p className="text-[11px] text-emerald-100/80">
              {mode === 'solo' ? '100% single deed' : `Held across ${ways} seats`}
            </p>
          </div>
        </div>
      </div>

      {/* Design Packages + Loan Estimator */}
      <div className={`grid gap-4 ${phoneMode ? 'grid-cols-1' : 'lg:grid-cols-12'}`}>
        <div className={`space-y-3 ${phoneMode ? '' : 'lg:col-span-6'}`}>
          <h3 className="font-display text-sm font-bold text-ink-900">
            1. Select Turnkey Farmhouse Package
          </h3>
          {FARMHOUSE_PACKAGES.map((p) => {
            const active = p.id === pkg.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPkgId(p.id)}
                className={`w-full cursor-pointer rounded-xl border p-4 text-left transition ${
                  active
                    ? 'border-forest-900 bg-moss-100/35 ring-1 ring-forest-900'
                    : 'border-linen-300 bg-white hover:border-forest-800/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Home className="h-4 w-4 text-forest-900" />
                      <span className="font-display text-sm font-bold text-ink-900">{p.name}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-ink-600">
                      {p.style} · {p.builtUpSqft.toLocaleString('en-IN')} sq.ft · {p.buildMonths} months
                    </p>
                  </div>
                  <span className="font-display text-sm font-bold text-forest-900 tabular-nums">
                    ₹{p.costLowLakh}–{p.costHighLakh} L
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {p.specs.map((s) => (
                    <span
                      key={s}
                      className="rounded bg-white px-2 py-0.5 text-[10px] font-medium text-ink-600 ring-1 ring-linen-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Loan Estimator */}
        <div className={phoneMode ? '' : 'lg:col-span-6'}>
          <div className="rounded-2xl border border-linen-300 bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-ink-900">
                <IndianRupee className="h-4 w-4 text-forest-900" />
                2. Indicative Loan Estimator (Up to ₹5 Cr)
              </h3>
              <span className="rounded bg-ochre-100 px-2 py-0.5 text-[10px] font-semibold text-ochre-600">
                8.9% ref. rate
              </span>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-ink-600">Monthly Household Income</span>
                  <span className="font-bold text-ink-900 tabular-nums">₹{incomeLakh.toFixed(1)} L</span>
                </div>
                <input
                  type="range"
                  min={1.5}
                  max={15}
                  step={0.5}
                  value={incomeLakh}
                  onChange={(e) => setIncomeLakh(Number(e.target.value))}
                  className="mt-1 h-1.5 w-full cursor-pointer accent-forest-900"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-ink-600">Existing Monthly EMIs</span>
                  <span className="font-bold text-ink-900 tabular-nums">₹{existingEmiK}k</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={250}
                  step={5}
                  value={existingEmiK}
                  onChange={(e) => setExistingEmiK(Number(e.target.value))}
                  className="mt-1 h-1.5 w-full cursor-pointer accent-forest-900"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-ink-600">Tenure</span>
                  <span className="font-bold text-ink-900 tabular-nums">{tenureYears} years</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={20}
                  step={1}
                  value={tenureYears}
                  onChange={(e) => setTenureYears(Number(e.target.value))}
                  className="mt-1 h-1.5 w-full cursor-pointer accent-forest-900"
                />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-linen-50 p-3.5 ring-1 ring-linen-200 tabular-nums">
              <div>
                <p className="text-[11px] text-ink-600">Indicative Eligibility</p>
                <p className="font-display text-xl font-bold text-forest-900">
                  {formatINR(eligibleLakh)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-ink-600">Est. EMI (65% share)</p>
                <p className="font-display text-xl font-bold text-ink-900">
                  ₹{emiDisplay.toLocaleString('en-IN')}/mo
                </p>
              </div>
            </div>

            <label className="mt-4 flex cursor-pointer items-start gap-2 text-[11px] text-ink-600">
              <input
                type="checkbox"
                checked={bankConsent}
                onChange={(e) => setBankConsent(e.target.checked)}
                className="mt-0.5 accent-forest-900"
              />
              <span>
                I consent to share this indicative requirement with Resalewala partner banks (NF-21:
                bank makes every credit decision).
              </span>
            </label>

            <button
              type="button"
              disabled={!bankConsent}
              onClick={() =>
                onNotify(
                  mode === 'coown'
                    ? `Co-own group (${ways} seats) & bank referral lead saved with consent.`
                    : 'Turnkey farmhouse & partner bank referral created in Zoho CRM.'
                )
              }
              className="mt-4 w-full cursor-pointer rounded-lg bg-forest-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {mode === 'coown'
                ? `Start ${ways}-Way Co-Own Group & Request Loan`
                : 'Request Partner Bank Callback'}
            </button>

            <p className="mt-3 flex items-center gap-1.5 text-[10px] text-ink-400">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              Indicative estimate only. Resalewala acts as a referral partner.
            </p>
          </div>
        </div>
      </div>

      {/* Registration to Keys Steps */}
      <div className="rounded-2xl border border-linen-300 bg-white p-5">
        <h3 className="mb-4 font-display text-sm font-bold text-ink-900">
          3. Turnkey Journey: Registration → Keys
        </h3>
        <div className={`grid gap-3 ${phoneMode ? 'grid-cols-1' : 'md:grid-cols-4'}`}>
          {steps.map((st, idx) => {
            const Icon = st.icon;
            return (
              <div
                key={st.label}
                className={`relative rounded-xl border p-3.5 ${
                  st.done
                    ? 'border-moss-600/35 bg-moss-100/35'
                    : 'border-linen-200 bg-linen-50/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white text-forest-900 shadow-xs">
                    <Icon className="h-4 w-4" />
                  </span>
                  {st.done ? (
                    <CheckCircle2 className="h-4 w-4 text-moss-600" />
                  ) : (
                    <span className="text-[10px] font-semibold uppercase text-ink-400">
                      Step {idx + 1}
                    </span>
                  )}
                </div>
                <p className="mt-2 font-display text-sm font-bold text-ink-900">{st.label}</p>
                <p className="mt-0.5 text-[11px] text-ink-600">{st.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
