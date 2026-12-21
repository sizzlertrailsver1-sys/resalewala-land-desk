import React from 'react';
import {
  MapPin,
  Search,
  Sparkles,
  ShieldCheck,
  Building2,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import { Language, ScreenId } from '../types';
import { UI_COPY } from '../data/i18n';
import { CURATED_PROJECTS, PARCELS } from '../data/mockData';
import { LitigationPill } from '../components/TrustBadge';

interface Props {
  lang: Language;
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  onNavigate: (s: ScreenId) => void;
  onSelectParcel: (id: string) => void;
  phoneMode: boolean;
}

const CHIPS = ['All', 'Konkan coast', 'Agricultural', 'NA plot', 'Commercial', 'Bulk ₹10 Cr+'];

export function Screen01Landing({
  lang,
  searchQuery,
  setSearchQuery,
  onNavigate,
  onSelectParcel,
  phoneMode,
}: Props) {
  const copy = UI_COPY[lang];
  const [activeChip, setActiveChip] = React.useState('Konkan coast');

  const quickQueries = [
    '2 acres near Alibaug under ₹2.5 Cr',
    'NA plot Dapoli sea-breeze ridge',
    'Bulk 30+ acres Raigad resort land',
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-forest-900 text-white shadow-lg">
        <div className="topo-grid pointer-events-none absolute inset-0 opacity-20" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-moss-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-ochre-600/20 blur-3xl" />

        <div className={`relative z-10 ${phoneMode ? 'p-5' : 'p-8 md:p-11'}`}>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-emerald-100 backdrop-blur-sm">
            <MapPin className="h-3.5 w-3.5 text-emerald-300" />
            <span>{copy.heroEyebrow}</span>
          </div>

          <div className={`grid gap-8 ${phoneMode ? 'grid-cols-1' : 'lg:grid-cols-12 lg:items-end'}`}>
            <div className={phoneMode ? '' : 'lg:col-span-8'}>
              <h1
                className={`font-display font-bold tracking-tight text-white ${
                  phoneMode ? 'text-2xl leading-tight' : 'text-3xl md:text-5xl md:leading-[1.08]'
                }`}
              >
                {copy.heroTitle}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-50/85 md:text-base">
                {copy.heroSubtitle}
              </p>

              {/* AI Plain-Language Search Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onNavigate('map');
                }}
                className="mt-6 flex flex-col gap-2 rounded-xl bg-white p-2 shadow-xl sm:flex-row sm:items-center"
              >
                <div className="flex flex-1 items-center gap-2.5 px-2.5">
                  <Sparkles className="h-4.5 w-4.5 shrink-0 text-moss-600" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={copy.searchPlaceholder}
                    className="w-full bg-transparent py-2 text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-forest-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-800"
                >
                  <Search className="h-4 w-4" />
                  {copy.searchCta}
                </button>
              </form>

              {/* Quick Suggestions */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium uppercase tracking-wider text-emerald-200/75">
                  AI Search:
                </span>
                {quickQueries.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      setSearchQuery(q);
                      onNavigate('map');
                    }}
                    className="cursor-pointer rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-xs text-emerald-50 transition hover:bg-white/20"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Trust Layer Summary Card */}
            <div className={phoneMode ? '' : 'lg:col-span-4'}>
              <div className="rounded-xl border border-white/15 bg-forest-950/60 p-4 backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                    Resalewala Trust Layer
                  </span>
                  <ShieldCheck className="h-4 w-4 text-emerald-300" />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 tabular-nums">
                  <div>
                    <p className="font-display text-2xl font-bold text-white">150+</p>
                    <p className="text-[11px] text-emerald-100/70">Target launch listings</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold text-white">2,140</p>
                    <p className="text-[11px] text-emerald-100/70">Active Alibaug buyers</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold text-emerald-300">3 Courts</p>
                    <p className="text-[11px] text-emerald-100/70">SC · Bombay HC · Dist.</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold text-amber-300">15 min</p>
                    <p className="text-[11px] text-emerald-100/70">Tele-caller SLA</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Land Type Chips */}
          <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-4">
            {CHIPS.map((chip) => {
              const active = activeChip === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    setActiveChip(chip);
                    onNavigate('map');
                  }}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-white text-forest-900 shadow-sm'
                      : 'bg-white/10 text-white/90 hover:bg-white/20'
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Promise strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-linen-300 bg-white px-4 py-3 text-xs text-ink-600">
        <div className="flex items-center gap-2 font-medium text-ink-900">
          <CheckCircle2 className="h-4 w-4 text-moss-600" />
          <span>{copy.onlyLandPromise}</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('seller')}
            className="inline-flex cursor-pointer items-center gap-1 font-semibold text-forest-900 hover:underline"
          >
            <TrendingUp className="h-3.5 w-3.5" />
            {copy.checkMyRate}
          </button>
          <span className="text-linen-300">|</span>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="inline-flex cursor-pointer items-center gap-1 font-semibold text-forest-900 hover:underline"
          >
            <Building2 className="h-3.5 w-3.5" />
            {copy.listProject}
          </button>
        </div>
      </div>

      {/* Verified Parcels This Week */}
      <section className="space-y-3">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-moss-600">
              Verified This Week · Alibaug Corridor
            </p>
            <h2 className="font-display text-xl font-bold text-ink-900">
              Direct owner parcels with 5-check clearance
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-forest-900 hover:underline"
          >
            Open live map
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className={`grid gap-4 ${phoneMode ? 'grid-cols-1' : 'md:grid-cols-3'}`}>
          {PARCELS.map((parcel) => (
            <button
              key={parcel.id}
              type="button"
              onClick={() => {
                onSelectParcel(parcel.id);
                onNavigate('verification');
              }}
              className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-linen-300 bg-white text-left transition hover:-translate-y-0.5 hover:border-forest-800/40 hover:shadow-md"
            >
              <div className={`relative h-32 bg-gradient-to-br ${parcel.imageTone} p-3.5`}>
                <div className="topo-grid absolute inset-0 opacity-25" />
                <div className="relative flex h-full flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded bg-white/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-white backdrop-blur-sm">
                      {parcel.codeName}
                    </span>
                    <LitigationPill badge={parcel.litigationBadge} compact />
                  </div>
                  <div className="flex items-end justify-between text-white">
                    <div>
                      <p className="text-[11px] text-emerald-100/80">
                        {parcel.village}, {parcel.taluka}
                      </p>
                      <p className="font-display text-lg font-bold tabular-nums">
                        ₹{parcel.askingPriceCr.toFixed(2)} Cr
                      </p>
                    </div>
                    <span className="rounded-md bg-white/15 px-2 py-1 text-[11px] font-semibold backdrop-blur-sm tabular-nums">
                      {parcel.areaMatchPct}% match
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex flex-1 flex-col justify-between p-3.5">
                <div>
                  <h3 className="font-display text-sm font-bold text-ink-900 group-hover:text-forest-900">
                    {parcel.title}
                  </h3>
                  <p className="mt-1 text-xs text-ink-600">{parcel.tagline}</p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-linen-200 pt-2.5 text-[11px] font-medium text-ink-600">
                  <span>{parcel.landType}</span>
                  <span className="inline-flex items-center gap-1 text-moss-600">
                    <Layers className="h-3 w-3" />
                    {parcel.checkedDate}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Curated Entry Strip */}
      <section className={`grid gap-3 ${phoneMode ? 'grid-cols-1' : 'md:grid-cols-3'}`}>
        <div
          onClick={() => onNavigate('report')}
          className="cursor-pointer rounded-xl border border-linen-300 bg-white p-4 transition hover:border-forest-800/40"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ochre-600">
            Engine B · AI Research
          </p>
          <h3 className="mt-1 font-display text-base font-bold text-ink-900">
            Alibaug 10-year land brief
          </h3>
          <p className="mt-1 text-xs text-ink-600">
            IGR Index-II median vs Ready Reckoner ASR trend + MTHL catalysts.
          </p>
        </div>
        <div
          onClick={() => onNavigate('farmhouse')}
          className="cursor-pointer rounded-xl border border-linen-300 bg-white p-4 transition hover:border-forest-800/40"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-moss-600">
            M17 & M18 · Turnkey
          </p>
          <h3 className="mt-1 font-display text-base font-bold text-ink-900">
            Solo vs 3-way co-ownership
          </h3>
          <p className="mt-1 text-xs text-ink-600">
            Split parcel, farmhouse package & indicative EMI up to ₹5 Cr.
          </p>
        </div>
        <div
          onClick={() => onNavigate('projects')}
          className="cursor-pointer rounded-xl border border-linen-300 bg-white p-4 transition hover:border-forest-800/40"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-forest-800">
            M19 · Curated Hub
          </p>
          <h3 className="mt-1 font-display text-base font-bold text-ink-900">
            {CURATED_PROJECTS.length} live plotted projects
          </h3>
          <p className="mt-1 text-xs text-ink-600">
            MahaRERA, NA order & cab site visits with GPS check-in proof.
          </p>
        </div>
      </section>
    </div>
  );
}
