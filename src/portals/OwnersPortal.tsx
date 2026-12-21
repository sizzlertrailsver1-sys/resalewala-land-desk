import React from 'react';
import {
  CheckCircle2,
  FileUp,
  Lock,
  ShieldCheck,
  TrendingUp,
  Users,
  ArrowRight,
} from 'lucide-react';
import { Language } from '../types';
import { CHONDHI_COMPARABLES } from '../data/mockData';
import { PortalHeader } from '../components/PortalHeader';
import { ProductFooter } from '../components/ProductFooter';
import { PortalId } from '../utils/router';

interface Props {
  lang: Language;
  setLang: (l: Language) => void;
  onSwitchPortal: (p: PortalId) => void;
  onNotify: (msg: string) => void;
}

export function OwnersPortal({ lang, setLang, onSwitchPortal, onNotify }: Props) {
  const [village, setVillage] = React.useState('Chondhi');
  const [taluka, setTaluka] = React.useState('Alibaug');
  const [gatNo, setGatNo] = React.useState('142');
  const [askedRate, setAskedRate] = React.useState(200);
  const [step, setStep] = React.useState<1 | 2 | 3>(1);
  const [consent, setConsent] = React.useState(false);

  const bandLow = 250;
  const bandHigh = 350;
  const rrFloor = 142;
  const activeBuyers = 2140;
  const maxScale = 420;
  const rrPct = (rrFloor / maxScale) * 100;
  const bandLeft = (bandLow / maxScale) * 100;
  const bandWidth = ((bandHigh - bandLow) / maxScale) * 100;
  const askedPct = Math.min(97, Math.max(3, (askedRate / maxScale) * 100));

  return (
    <div className="min-h-screen bg-linen-100">
      <PortalHeader
        portal="owners"
        onSwitchPortal={onSwitchPortal}
        navItems={[
          { id: 'valuation', label: 'Check Land Rate' },
          { id: 'list', label: 'List Your Land' },
          { id: 'comps', label: 'Registered Sales' },
        ]}
        activeNav="valuation"
        onSelectNav={(id) => {
          const el = document.getElementById(id);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        lang={lang}
        setLang={setLang}
        primaryCta={{
          label: 'List Direct · Free',
          onClick: () => document.getElementById('list')?.scrollIntoView({ behavior: 'smooth' }),
        }}
      />

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6">
        {/* Hero Header */}
        <section className="rounded-3xl bg-forest-900 p-7 text-white shadow-lg sm:p-10">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-emerald-100">
              For Landowners & Farmers · Maharashtra & Konkan
            </span>
            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
              Know what buyers are actually paying in your village.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-emerald-100/85 sm:text-base">
              Enter your village and Gat number to see live buyer demand, registered sale
              benchmarks, and protect your personal number while selling direct.
            </p>
          </div>
        </section>

        {/* Check My Land Rate */}
        <section id="valuation" className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="rounded-2xl border border-linen-300 bg-white p-6 shadow-xs">
              <h2 className="font-display text-xl font-bold text-ink-900">Check My Land Rate</h2>
              <p className="mt-1 text-xs text-ink-600">
                Aggregate corridor demand only — individual buyer identities are never exposed.
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-linen-200 bg-linen-50 px-3 py-2">
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">
                    Village
                  </label>
                  <input
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    className="w-full bg-transparent text-sm font-bold text-ink-900 focus:outline-none"
                  />
                </div>
                <div className="rounded-xl border border-linen-200 bg-linen-50 px-3 py-2">
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">
                    Taluka
                  </label>
                  <input
                    value={taluka}
                    onChange={(e) => setTaluka(e.target.value)}
                    className="w-full bg-transparent text-sm font-bold text-ink-900 focus:outline-none"
                  />
                </div>
                <div className="rounded-xl border border-linen-200 bg-linen-50 px-3 py-2">
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">
                    Gat / Survey No.
                  </label>
                  <input
                    value={gatNo}
                    onChange={(e) => setGatNo(e.target.value)}
                    className="w-full bg-transparent font-mono text-sm font-bold text-ink-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-ink-600">Your expected asking rate</span>
                  <span className="font-display text-base font-bold text-forest-900 tabular-nums">
                    ₹{askedRate} / sq.ft
                  </span>
                </div>
                <input
                  type="range"
                  min={120}
                  max={400}
                  step={10}
                  value={askedRate}
                  onChange={(e) => setAskedRate(Number(e.target.value))}
                  className="mt-2 h-1.5 w-full cursor-pointer accent-forest-900"
                />
              </div>

              {/* Rate Band Visual */}
              <div className="mt-9 pb-7">
                <div className="relative h-5 rounded-full bg-linen-200">
                  <div
                    style={{ left: `${bandLeft}%`, width: `${bandWidth}%` }}
                    className="absolute bottom-0 top-0 rounded-full bg-moss-600/30 ring-2 ring-moss-600"
                  >
                    <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-bold text-moss-600 tabular-nums">
                      Buyer Band ₹{bandLow}–{bandHigh}
                    </span>
                  </div>
                  <div style={{ left: `${rrPct}%` }} className="absolute -top-1 h-7 w-0.5 bg-ink-600">
                    <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold text-ink-600 tabular-nums">
                      RR ₹{rrFloor}
                    </span>
                  </div>
                  <div
                    style={{ left: `${askedPct}%` }}
                    className="absolute -top-2 h-9 w-3.5 -translate-x-1/2 rounded-full border-2 border-white bg-forest-900 shadow-lg"
                  >
                    <span className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-forest-900 px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                      Your Rate ₹{askedRate}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-2 rounded-xl bg-moss-100/60 px-4 py-3 text-xs text-forest-900">
                <TrendingUp className="mr-1.5 inline h-4 w-4 text-moss-600" />
                {askedRate < bandLow ? (
                  <>
                    At <strong>₹{askedRate}/sq.ft</strong>, your parcel in {village} Gat {gatNo} sits{' '}
                    <strong>₹{bandLow - askedRate}/sq.ft below</strong> the active buyer band.
                    Verified listing helps you command full market value.
                  </>
                ) : (
                  <>
                    Your expected rate of <strong>₹{askedRate}/sq.ft</strong> is benchmarked against
                    5 recent registered sales within 2.5 km of {village}.
                  </>
                )}
              </p>
            </div>

            {/* Nearest Registered Sales */}
            <div id="comps" className="rounded-2xl border border-linen-300 bg-white p-6">
              <h3 className="font-display text-base font-bold text-ink-900">
                5 Nearest Registered Sales (IGR Index-II)
              </h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-linen-200 text-[10px] uppercase tracking-wider text-ink-400">
                      <th className="pb-2">Village</th>
                      <th className="pb-2">Date</th>
                      <th className="pb-2">Area</th>
                      <th className="pb-2">Rate</th>
                      <th className="pb-2">Distance</th>
                      <th className="pb-2">Road</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-linen-200 tabular-nums">
                    {CHONDHI_COMPARABLES.map((c) => (
                      <tr key={c.id}>
                        <td className="py-2.5 font-semibold text-ink-900">{c.village}</td>
                        <td className="py-2.5 text-ink-600">{c.regDate}</td>
                        <td className="py-2.5 text-ink-600">{c.areaGuntha} guntha</td>
                        <td className="py-2.5 font-bold text-forest-900">₹{c.ratePerSqft}/sf</td>
                        <td className="py-2.5 text-ink-600">{c.distanceKm} km</td>
                        <td className="py-2.5 text-ink-600">{c.roadAccess}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Column: Live Demand + 3-Step Owner Listing */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl bg-forest-900 p-6 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                  Live Demand
                </span>
                <Users className="h-5 w-5 text-emerald-300" />
              </div>
              <p className="mt-4 font-display text-5xl font-bold tabular-nums">
                {activeBuyers.toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-sm text-emerald-100/85">
                active buyers searching <strong>{taluka}</strong> right now
              </p>
              <div className="mt-4 space-y-2 rounded-xl bg-white/10 p-3.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-emerald-100/75">Buyer willingness-to-pay</span>
                  <span className="font-bold tabular-nums">₹{bandLow}–{bandHigh} / sf</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-100/75">Ready Reckoner floor</span>
                  <span className="font-semibold text-amber-200 tabular-nums">₹{rrFloor} / sf</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-100/75">Your contact privacy</span>
                  <span className="font-semibold text-emerald-300">
                    <Lock className="mr-1 inline h-3 w-3" /> Never public
                  </span>
                </div>
              </div>
            </div>

            {/* 3-Step Direct Listing Form */}
            <div id="list" className="rounded-2xl border border-linen-300 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-ink-900">
                  List Your Land in 3 Steps
                </h3>
                <span className="text-xs font-bold text-moss-600">Step {step} / 3</span>
              </div>
              <div className="mt-3 flex gap-1.5">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className={`h-1.5 flex-1 rounded-full ${
                      step >= n ? 'bg-forest-900' : 'bg-linen-200'
                    }`}
                  />
                ))}
              </div>

              {step === 1 && (
                <div className="mt-4 space-y-3 text-xs">
                  <p className="font-semibold text-ink-900">1. Land Location & Area</p>
                  <input
                    placeholder="District & Taluka (e.g. Alibaug, Raigad)"
                    className="w-full rounded-lg border border-linen-300 bg-linen-50 px-3 py-2.5 focus:border-forest-900 focus:outline-none"
                  />
                  <input
                    placeholder="Approximate Area (acres or guntha)"
                    className="w-full rounded-lg border border-linen-300 bg-linen-50 px-3 py-2.5 focus:border-forest-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-forest-900 py-2.5 font-bold text-white hover:bg-forest-800"
                  >
                    Continue to Documents <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="mt-4 space-y-3 text-xs">
                  <p className="font-semibold text-ink-900">2. Upload 7/12 & 8A (or enter Gat No.)</p>
                  <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-linen-300 bg-linen-50 p-6 text-center">
                    <FileUp className="h-6 w-6 text-forest-900" />
                    <p className="mt-2 font-semibold text-ink-900">Drop PDF or photo of latest 7/12</p>
                    <p className="text-[11px] text-ink-400">Encrypted & never shown publicly</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="cursor-pointer rounded-xl border border-linen-300 px-4 py-2.5 font-semibold text-ink-600"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="flex-1 cursor-pointer rounded-xl bg-forest-900 py-2.5 font-bold text-white hover:bg-forest-800"
                    >
                      Continue to Consent
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="mt-4 space-y-3 text-xs">
                  <p className="font-semibold text-ink-900">3. Verification Consent</p>
                  <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-linen-200 bg-linen-50 p-3 text-[11px] text-ink-600">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 accent-forest-900"
                    />
                    <span>
                      I authorize Resalewala to verify my 7/12, mutations, and court records. Keep
                      my phone number private and show my name only with consent.
                    </span>
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="cursor-pointer rounded-xl border border-linen-300 px-4 py-2.5 font-semibold text-ink-600"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      disabled={!consent}
                      onClick={() => {
                        onNotify('Land submitted! Our team will call you within 24 hours.');
                        setStep(1);
                        setConsent(false);
                      }}
                      className="flex-1 cursor-pointer rounded-xl bg-moss-600 py-2.5 font-bold text-white hover:bg-forest-800 disabled:opacity-45"
                    >
                      <ShieldCheck className="mr-1 inline h-4 w-4" /> Submit for Verification
                    </button>
                  </div>
                </div>
              )}

              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-ink-400">
                <CheckCircle2 className="h-3.5 w-3.5 text-moss-600" /> Callback guaranteed within 24 hours.
              </p>
            </div>
          </div>
        </section>
      </main>

      <ProductFooter portal="owners" onSwitchPortal={onSwitchPortal} />
    </div>
  );
}
