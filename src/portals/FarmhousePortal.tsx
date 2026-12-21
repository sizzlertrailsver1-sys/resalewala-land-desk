import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileSignature,
  HardHat,
  Home,
  IndianRupee,
  KeyRound,
  Stamp,
  Users,
} from 'lucide-react';
import { Language } from '../types';
import { FARMHOUSE_PACKAGES, formatINR } from '../data/mockData';
import { PortalHeader } from '../components/PortalHeader';
import { ProductFooter } from '../components/ProductFooter';
import { PortalId } from '../utils/router';

interface Props {
  lang: Language;
  setLang: (l: Language) => void;
  onSwitchPortal: (p: PortalId) => void;
  onNotify: (msg: string) => void;
}

export function FarmhousePortal({ lang, setLang, onSwitchPortal, onNotify }: Props) {
  const [mode, setMode] = React.useState<'solo' | 'coown'>('coown');
  const [ways, setWays] = React.useState(3);
  const [selectedPkgId, setSelectedPkgId] = React.useState(FARMHOUSE_PACKAGES[1].id);
  const [incomeLakh, setIncomeLakh] = React.useState(4.5);
  const [existingEmiK, setExistingEmiK] = React.useState(35);
  const [tenureYears, setTenureYears] = React.useState(15);
  const [bankConsent, setBankConsent] = React.useState(false);

  const pkg = FARMHOUSE_PACKAGES.find((p) => p.id === selectedPkgId) || FARMHOUSE_PACKAGES[0];
  const landCostLakh = 218;
  const buildMidLakh = (pkg.costLowLakh + pkg.costHighLakh) / 2;
  const divisor = mode === 'solo' ? 1 : ways;
  const perBuyerLakh = (landCostLakh + buildMidLakh) / divisor;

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
    { label: 'Registration', desc: '7/12 sale deed & mutation recorded', icon: Stamp, done: true },
    { label: 'Approvals', desc: 'NA order & local architectural sanction', icon: FileSignature, done: true },
    { label: 'Build', desc: `${pkg.buildMonths}-month turnkey execution`, icon: HardHat, done: false },
    { label: 'Keys', desc: 'Handover with solar & landscaping', icon: KeyRound, done: false },
  ];

  return (
    <div className="min-h-screen bg-linen-100">
      <PortalHeader
        portal="farmhouse"
        onSwitchPortal={onSwitchPortal}
        navItems={[
          { id: 'configure', label: 'Configurator' },
          { id: 'packages', label: 'Villa Packages' },
          { id: 'journey', label: 'Build Journey' },
        ]}
        activeNav="configure"
        onSelectNav={() => {}}
        lang={lang}
        setLang={setLang}
        primaryCta={{
          label: 'Browse Land Parcels',
          onClick: () => onSwitchPortal('buyers'),
        }}
      />

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6">
        {/* Villa Hero */}
        <section className="relative overflow-hidden rounded-3xl shadow-xl">
          <img
            src="/images/hero-villa.jpg"
            alt="Modern Konkan courtyard farmhouse villa in Alibaug"
            className="h-[340px] w-full object-cover sm:h-[380px]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950/90 via-forest-950/55 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center p-6 sm:p-10 md:p-12">
            <div className="max-w-xl text-white">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-emerald-100 backdrop-blur-sm">
                Turnkey Farmhouse & Co-Ownership
              </span>
              <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Turn verified land into your ready Konkan retreat.
              </h1>
              <p className="mt-2 text-sm text-white/85">
                Buy solo or split a 2-acre Alibaug orchard 2 to 5 ways, choose an architectural villa
                package, and plan bank financing — from registration to keys.
              </p>
            </div>
          </div>
        </section>

        {/* Ownership Configurator */}
        <section className="rounded-2xl border border-linen-300 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-ink-900">
                Chondhi Orchard Estate (RW-ALI-204)
              </h2>
              <p className="text-xs text-ink-600">
                2.0 acres (80 guntha) · Alibaug · Base land cost ₹2.18 Cr
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 sm:items-end">
              <div className="flex items-center rounded-xl border border-linen-300 bg-linen-100 p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setMode('solo')}
                  className={`cursor-pointer rounded-lg px-4 py-1.5 transition ${
                    mode === 'solo' ? 'bg-forest-900 text-white shadow-xs' : 'text-ink-600'
                  }`}
                >
                  Solo Owner
                </button>
                <button
                  type="button"
                  onClick={() => setMode('coown')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-1.5 transition ${
                    mode === 'coown' ? 'bg-forest-900 text-white shadow-xs' : 'text-ink-600'
                  }`}
                >
                  <Users className="h-3.5 w-3.5" /> Co-Own ({ways}-way)
                </button>
              </div>
              {mode === 'coown' && (
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-600">
                  <span>Number of co-owners:</span>
                  {[2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setWays(n)}
                      className={`h-6 w-6 cursor-pointer rounded-md border text-[11px] ${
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

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-linen-50 p-4 ring-1 ring-linen-200">
              <p className="text-[11px] text-ink-600">Your Area Share</p>
              <p className="font-display text-2xl font-bold text-ink-900 tabular-nums">
                {(2 / divisor).toFixed(2)} ac
              </p>
              <p className="text-[11px] text-ink-400">
                {Math.round(80 / divisor)} guntha ({Math.round(100 / divisor)}%)
              </p>
            </div>
            <div className="rounded-xl bg-linen-50 p-4 ring-1 ring-linen-200">
              <p className="text-[11px] text-ink-600">Land Share</p>
              <p className="font-display text-2xl font-bold text-ink-900 tabular-nums">
                {formatINR(landCostLakh / divisor)}
              </p>
              <p className="text-[11px] text-ink-400">From ₹2.18 Cr parcel</p>
            </div>
            <div className="rounded-xl bg-linen-50 p-4 ring-1 ring-linen-200">
              <p className="text-[11px] text-ink-600">Villa Build Share</p>
              <p className="font-display text-2xl font-bold text-ink-900 tabular-nums">
                {formatINR(buildMidLakh / divisor)}
              </p>
              <p className="text-[11px] text-ink-400">{pkg.builtUpSqft.toLocaleString('en-IN')} sq.ft</p>
            </div>
            <div className="rounded-xl bg-forest-900 p-4 text-white">
              <p className="text-[11px] text-emerald-200">Total Per Buyer</p>
              <p className="font-display text-2xl font-bold tabular-nums">{formatINR(perBuyerLakh)}</p>
              <p className="text-[11px] text-emerald-100/80">
                {mode === 'solo' ? '100% single deed' : `Split across ${ways} seats`}
              </p>
            </div>
          </div>
        </section>

        {/* Packages + Loan Estimator */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-6">
            <h3 className="font-display text-lg font-bold text-ink-900">Choose a Villa Package</h3>
            {FARMHOUSE_PACKAGES.map((p) => {
              const active = p.id === pkg.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPkgId(p.id)}
                  className={`w-full cursor-pointer rounded-2xl border p-5 text-left transition ${
                    active
                      ? 'border-forest-900 bg-moss-100/35 ring-1 ring-forest-900'
                      : 'border-linen-300 bg-white hover:border-forest-800/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Home className="h-4 w-4 text-forest-900" />
                        <span className="font-display text-base font-bold text-ink-900">
                          {p.name}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-ink-600">
                        {p.style} · {p.builtUpSqft.toLocaleString('en-IN')} sq.ft · {p.buildMonths}{' '}
                        months
                      </p>
                    </div>
                    <span className="font-display text-base font-bold text-forest-900 tabular-nums">
                      ₹{p.costLowLakh}–{p.costHighLakh} L
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.specs.map((s) => (
                      <span
                        key={s}
                        className="rounded-md bg-white px-2.5 py-1 text-[11px] font-medium text-ink-600 ring-1 ring-linen-200"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-linen-300 bg-white p-6">
              <div className="flex items-center justify-between">
                <h3 className="inline-flex items-center gap-1.5 font-display text-lg font-bold text-ink-900">
                  <IndianRupee className="h-4.5 w-4.5 text-forest-900" /> Loan Estimator
                </h3>
                <span className="rounded-full bg-ochre-100 px-2.5 py-0.5 text-[11px] font-semibold text-ochre-600">
                  Up to ₹5 Cr
                </span>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <div className="flex justify-between text-xs">
                    <span className="text-ink-600">Monthly Household Income</span>
                    <span className="font-bold text-ink-900 tabular-nums">
                      ₹{incomeLakh.toFixed(1)} L
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1.5}
                    max={15}
                    step={0.5}
                    value={incomeLakh}
                    onChange={(e) => setIncomeLakh(Number(e.target.value))}
                    className="mt-1.5 h-1.5 w-full cursor-pointer accent-forest-900"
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
                    className="mt-1.5 h-1.5 w-full cursor-pointer accent-forest-900"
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
                    className="mt-1.5 h-1.5 w-full cursor-pointer accent-forest-900"
                  />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 rounded-xl bg-linen-50 p-4 ring-1 ring-linen-200 tabular-nums">
                <div>
                  <p className="text-[11px] text-ink-600">Indicative Eligibility</p>
                  <p className="font-display text-2xl font-bold text-forest-900">
                    {formatINR(eligibleLakh)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-ink-600">Est. Monthly EMI</p>
                  <p className="font-display text-2xl font-bold text-ink-900">
                    ₹{emiDisplay.toLocaleString('en-IN')}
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
                  I consent to share this requirement with partner banks. Resalewala acts as a
                  referral partner; the bank makes every credit decision.
                </span>
              </label>

              <button
                type="button"
                disabled={!bankConsent}
                onClick={() =>
                  onNotify(
                    mode === 'coown'
                      ? `${ways}-way co-ownership inquiry & financing request submitted.`
                      : 'Turnkey farmhouse financing consultation booked.'
                  )
                }
                className="mt-4 w-full cursor-pointer rounded-xl bg-forest-900 py-3 text-xs font-bold text-white transition hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {mode === 'coown'
                  ? `Reserve ${ways}-Way Co-Own Seat`
                  : 'Request Partner Bank Callback'}
              </button>

              <p className="mt-3 flex items-center gap-1.5 text-[10px] text-ink-400">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" /> Indicative estimate based on 8.9%
                reference rate.
              </p>
            </div>
          </div>
        </section>

        {/* Journey */}
        <section className="rounded-2xl border border-linen-300 bg-white p-6">
          <h3 className="mb-4 font-display text-lg font-bold text-ink-900">
            From Registration to Keys
          </h3>
          <div className="grid gap-3 md:grid-cols-4">
            {steps.map((st, idx) => {
              const Icon = st.icon;
              return (
                <div
                  key={st.label}
                  className={`rounded-xl border p-4 ${
                    st.done ? 'border-moss-600/35 bg-moss-100/35' : 'border-linen-200 bg-linen-50/70'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-forest-900 shadow-xs">
                      <Icon className="h-4 w-4" />
                    </span>
                    {st.done ? (
                      <CheckCircle2 className="h-4 w-4 text-moss-600" />
                    ) : (
                      <span className="text-[10px] font-semibold uppercase text-ink-400">
                        Phase {idx + 1}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 font-display text-sm font-bold text-ink-900">{st.label}</p>
                  <p className="mt-0.5 text-xs text-ink-600">{st.desc}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <ProductFooter portal="farmhouse" onSwitchPortal={onSwitchPortal} />
    </div>
  );
}
