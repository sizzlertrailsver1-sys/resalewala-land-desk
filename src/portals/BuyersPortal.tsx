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
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  Lock,
  Mail,
  Map as MapIcon,
  MapPin,
  MessageCircle,
  Phone,
  PhoneCall,
  Satellite,
  Scale,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrainFront,
  Unlock,
  Video,
} from 'lucide-react';
import { AreaUnit, Language } from '../types';
import { UI_COPY } from '../data/i18n';
import { ALIBAUG_RATE_TREND, CURATED_PROJECTS, PARCELS, formatArea } from '../data/mockData';
import { LitigationPill, NdaPill } from '../components/TrustBadge';
import { PortalHeader } from '../components/PortalHeader';
import { PortalId } from '../utils/router';
import { ProductFooter } from '../components/ProductFooter';

type BuyerView = 'home' | 'map' | 'detail' | 'insights';

interface Props {
  lang: Language;
  setLang: (l: Language) => void;
  onSwitchPortal: (p: PortalId) => void;
  onNotify: (msg: string) => void;
}

const CHIPS = ['All', 'Konkan coast', 'Agricultural', 'NA plot', 'Commercial', 'Bulk ₹10 Cr+'];

export function BuyersPortal({ lang, setLang, onSwitchPortal, onNotify }: Props) {
  const copy = UI_COPY[lang];
  const [view, setView] = React.useState<BuyerView>('home');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [areaUnit, setAreaUnit] = React.useState<AreaUnit>('acre');
  const [selectedParcelId, setSelectedParcelId] = React.useState(PARCELS[0].id);
  const [ndaUnlockedIds, setNdaUnlockedIds] = React.useState<Record<string, boolean>>({});

  // Map filters
  const [regionMode, setRegionMode] = React.useState<'konkan' | 'maharashtra'>('konkan');
  const [greenOnly, setGreenOnly] = React.useState(false);
  const [droneOnly, setDroneOnly] = React.useState(false);
  const [maxBudgetCr, setMaxBudgetCr] = React.useState(45);
  const [satYear, setSatYear] = React.useState(2026);
  const [layers, setLayers] = React.useState({
    dpZone: true,
    crz: true,
    water: false,
    power: false,
  });

  // Modals
  const [showNdaModal, setShowNdaModal] = React.useState(false);
  const [showOtpModal, setShowOtpModal] = React.useState(false);

  const selectedParcel = PARCELS.find((p) => p.id === selectedParcelId) || PARCELS[0];
  const ndaUnlocked = !!ndaUnlockedIds[selectedParcel.id];

  const filteredParcels = PARCELS.filter((p) => {
    if (greenOnly && p.litigationBadge !== 'green') return false;
    if (droneOnly && !p.hasDroneTour) return false;
    if (p.askingPriceCr > maxBudgetCr) return false;
    return true;
  });

  const activeMapParcel =
    filteredParcels.find((p) => p.id === selectedParcelId) || filteredParcels[0] || PARCELS[0];

  const openDetail = (id: string) => {
    setSelectedParcelId(id);
    setView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems = [
    { id: 'home', label: 'Discover' },
    { id: 'map', label: 'Explore Map' },
    { id: 'insights', label: 'Market Insights' },
  ];

  const bandMax = Math.max(selectedParcel.bandHighSqft + 60, selectedParcel.pricePerSqft + 40);
  const askingPct = Math.min(96, Math.max(4, (selectedParcel.pricePerSqft / bandMax) * 100));
  const rrPct = Math.min(96, Math.max(4, (selectedParcel.readyReckonerSqft / bandMax) * 100));
  const bandStart = (selectedParcel.bandLowSqft / bandMax) * 100;
  const bandWidth = ((selectedParcel.bandHighSqft - selectedParcel.bandLowSqft) / bandMax) * 100;

  return (
    <div className="min-h-screen bg-linen-100">
      <PortalHeader
        portal="buyers"
        onSwitchPortal={onSwitchPortal}
        navItems={navItems}
        activeNav={view === 'detail' ? 'map' : view}
        onSelectNav={(id) => {
          setView(id as BuyerView);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        lang={lang}
        setLang={setLang}
        primaryCta={{
          label: 'List Your Land',
          onClick: () => onSwitchPortal('owners'),
        }}
      />

      {/* HOME */}
      {view === 'home' && (
        <main className="mx-auto max-w-7xl space-y-12 px-4 py-6 sm:px-6">
          {/* Editorial Aerial Hero */}
          <section className="relative overflow-hidden rounded-3xl shadow-xl">
            <img
              src="/images/hero-alibaug.jpg"
              alt="Aerial view of coastal coconut and mango orchard land in Alibaug, Konkan"
              className="h-[460px] w-full object-cover sm:h-[500px]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/45 to-forest-950/20" />

            <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10 md:p-12">
              <div className="max-w-3xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-emerald-100 backdrop-blur-md">
                  <MapPin className="h-3.5 w-3.5 text-emerald-300" />
                  {copy.heroEyebrow}
                </span>
                <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl sm:leading-[1.06]">
                  {copy.heroTitle}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
                  {copy.heroSubtitle}
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setView('map');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="mt-6 flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl sm:flex-row sm:items-center"
                >
                  <div className="flex flex-1 items-center gap-2.5 px-3">
                    <Sparkles className="h-4.5 w-4.5 shrink-0 text-moss-600" />
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={copy.searchPlaceholder}
                      className="w-full bg-transparent py-2.5 text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-forest-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-forest-800"
                  >
                    <Search className="h-4 w-4" />
                    {copy.searchCta}
                  </button>
                </form>

                <div className="mt-4 flex flex-wrap gap-2">
                  {CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => {
                        setSearchQuery(chip === 'All' ? '' : `${chip} in Alibaug`);
                        setView('map');
                      }}
                      className="cursor-pointer rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-white hover:text-forest-900"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Trust Bar */}
          <section className="grid gap-4 rounded-2xl border border-linen-300 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-moss-100 text-moss-600">
                <Satellite className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-sm font-bold text-ink-900">Satellite Area Match</p>
                <p className="mt-0.5 text-xs text-ink-600">
                  Every boundary compared against 7/12 record area.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-moss-100 text-moss-600">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-sm font-bold text-ink-900">7/12 Lineage History</p>
                <p className="mt-0.5 text-xs text-ink-600">
                  30-year mutation chain verified by specialist advocates.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-moss-100 text-moss-600">
                <Scale className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-sm font-bold text-ink-900">Multi-Court Screening</p>
                <p className="mt-0.5 text-xs text-ink-600">
                  Supreme Court, Bombay HC & district court checks.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-moss-100 text-moss-600">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-sm font-bold text-ink-900">Zero-Spam Privacy</p>
                <p className="mt-0.5 text-xs text-ink-600">
                  Masked calling & Aadhaar e-sign NDA before owner details.
                </p>
              </div>
            </div>
          </section>

          {/* Featured Verified Parcels */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-moss-600">
                  Verified This Week
                </p>
                <h2 className="font-display text-2xl font-bold text-ink-900">
                  Direct-owner parcels in the Alibaug corridor
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setView('map')}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-forest-900 hover:underline"
              >
                Explore all on map <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {PARCELS.map((parcel, idx) => (
                <button
                  key={parcel.id}
                  type="button"
                  onClick={() => openDetail(parcel.id)}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-linen-300 bg-white text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={
                        idx === 0
                          ? '/images/hero-alibaug.jpg'
                          : idx === 1
                          ? '/images/hero-villa.jpg'
                          : '/images/hero-estate.jpg'
                      }
                      alt={parcel.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />
                    <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                      <span className="rounded-md bg-white/90 px-2 py-0.5 font-mono text-[10px] font-bold text-forest-900 backdrop-blur-sm">
                        {parcel.codeName}
                      </span>
                      <LitigationPill badge={parcel.litigationBadge} compact />
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                      <div>
                        <p className="text-[11px] text-white/85">
                          {parcel.village}, {parcel.taluka}
                        </p>
                        <p className="font-display text-xl font-bold tabular-nums">
                          ₹{parcel.askingPriceCr.toFixed(2)} Cr
                        </p>
                      </div>
                      <span className="rounded-lg bg-forest-900/85 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm tabular-nums">
                        {parcel.areaMatchPct}% area match
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="font-display text-base font-bold text-ink-900 group-hover:text-forest-900">
                        {parcel.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-600">{parcel.tagline}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-linen-200 pt-3 text-xs text-ink-600">
                      <span className="font-medium tabular-nums">
                        {formatArea(parcel.areaSqm, areaUnit)} · ₹{parcel.pricePerSqft}/sq.ft
                      </span>
                      <span className="font-semibold text-forest-900">Inspect →</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Ecosystem Cross-Links */}
          <section className="grid gap-4 md:grid-cols-2">
            <div className="relative overflow-hidden rounded-2xl bg-forest-900 p-6 text-white">
              <div className="topo-grid absolute inset-0 opacity-20" />
              <div className="relative">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  Resalewala Build
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold">
                  Buy land & build a turnkey farmhouse together
                </h3>
                <p className="mt-2 max-w-md text-xs leading-relaxed text-emerald-100/80">
                  Split a verified parcel 2–5 ways with family or friends, pick a Konkan villa
                  package, and estimate bank loan eligibility up to ₹5 Cr.
                </p>
                <button
                  type="button"
                  onClick={() => onSwitchPortal('farmhouse')}
                  className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-forest-900 hover:bg-emerald-50"
                >
                  Explore Farmhouse & Co-Own <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-linen-300 bg-white p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-ochre-600">
                Alibaug Market Brief
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-ink-900">
                10-year registered rates & infrastructure catalysts
              </h3>
              <p className="mt-2 max-w-md text-xs leading-relaxed text-ink-600">
                See real IGR Index-II median trends alongside official Ready Reckoner floors before
                you make an offer.
              </p>
              <button
                type="button"
                onClick={() => setView('insights')}
                className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-forest-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-forest-800"
              >
                Read Alibaug Brief <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </section>
        </main>
      )}

      {/* EXPLORE MAP */}
      {view === 'map' && (
        <main className="mx-auto max-w-7xl space-y-4 px-4 py-6 sm:px-6">
          <div className="rounded-2xl border border-linen-300 bg-white p-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-900 text-white">
                  <SlidersHorizontal className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-ink-900">
                    Explore Verified Land
                  </h2>
                  <p className="text-xs text-ink-600">
                    {searchQuery
                      ? `Showing matches for “${searchQuery}”`
                      : 'Filter by corridor, budget, drone tour & legal clarity'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center rounded-lg border border-linen-300 bg-linen-50 p-0.5 text-[11px] font-semibold">
                  {(['acre', 'guntha', 'hectare', 'sqft'] as AreaUnit[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setAreaUnit(u)}
                      className={`cursor-pointer rounded-md px-2 py-1 capitalize transition ${
                        areaUnit === u ? 'bg-white text-forest-900 shadow-xs' : 'text-ink-600'
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onNotify('Search alert saved — we will notify you on WhatsApp & email.')
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-forest-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-800"
                >
                  <Bell className="h-3.5 w-3.5" />
                  Save Alert
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <div className="rounded-xl border border-linen-200 bg-linen-50 px-3 py-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">
                  Corridor
                </span>
                <p className="text-xs font-semibold text-ink-900">Alibaug · Raigad</p>
              </div>
              <div className="rounded-xl border border-linen-200 bg-linen-50 px-3 py-2">
                <div className="flex justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">
                    Max Budget
                  </span>
                  <span className="text-[11px] font-bold text-forest-900 tabular-nums">
                    ₹{maxBudgetCr} Cr
                  </span>
                </div>
                <input
                  type="range"
                  min={1.5}
                  max={45}
                  step={0.5}
                  value={maxBudgetCr}
                  onChange={(e) => setMaxBudgetCr(Number(e.target.value))}
                  className="mt-1 h-1.5 w-full cursor-pointer accent-forest-900"
                />
              </div>
              <div className="rounded-xl border border-linen-200 bg-linen-50 px-3 py-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">
                  Land Type
                </span>
                <p className="text-xs font-semibold text-ink-900">Konkan · NA · Bulk</p>
              </div>
              <button
                type="button"
                onClick={() => setDroneOnly((d) => !d)}
                className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-left transition ${
                  droneOnly
                    ? 'border-forest-900 bg-forest-900/5 text-forest-900'
                    : 'border-linen-200 bg-linen-50 text-ink-600'
                }`}
              >
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-ink-400">
                    Aerial View
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold">
                    <Video className="h-3.5 w-3.5" /> Has drone tour
                  </span>
                </div>
                {droneOnly && <Check className="h-4 w-4 text-forest-900" />}
              </button>
              <button
                type="button"
                onClick={() => setGreenOnly((g) => !g)}
                className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-left transition ${
                  greenOnly
                    ? 'border-moss-600 bg-moss-100 text-moss-600'
                    : 'border-linen-200 bg-linen-50 text-ink-600'
                }`}
              >
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-ink-400">
                    Legal Clarity
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold">
                    <ShieldCheck className="h-3.5 w-3.5" /> Clear title only
                  </span>
                </div>
                {greenOnly && <Check className="h-4 w-4 text-moss-600" />}
              </button>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="relative flex h-[480px] flex-col overflow-hidden rounded-2xl border border-linen-300 bg-[#E6ECE5] shadow-xs">
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-forest-900/10 bg-white/90 px-3 py-2 backdrop-blur-sm">
                  <div className="flex items-center gap-1 rounded-lg bg-linen-100 p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setRegionMode('konkan')}
                      className={`cursor-pointer rounded-md px-2.5 py-1 ${
                        regionMode === 'konkan' ? 'bg-forest-900 text-white' : 'text-ink-600'
                      }`}
                    >
                      Konkan Coast
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegionMode('maharashtra')}
                      className={`cursor-pointer rounded-md px-2.5 py-1 ${
                        regionMode === 'maharashtra' ? 'bg-forest-900 text-white' : 'text-ink-600'
                      }`}
                    >
                      All Maharashtra
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="inline-flex items-center gap-1 font-semibold text-ink-600">
                      <Layers className="h-3.5 w-3.5" /> Layers:
                    </span>
                    {[
                      ['dpZone', 'DP Zone'],
                      ['crz', 'CRZ'],
                      ['water', 'Water'],
                      ['power', 'Power'],
                    ].map(([key, label]) => {
                      const k = key as keyof typeof layers;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setLayers((prev) => ({ ...prev, [k]: !prev[k] }))}
                          className={`cursor-pointer rounded-full border px-2.5 py-0.5 font-medium ${
                            layers[k]
                              ? 'border-forest-900 bg-forest-900 text-white'
                              : 'border-linen-300 bg-white text-ink-600'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="relative flex-1 overflow-hidden">
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full">
                    <path
                      d="M0,0 L26,0 Q20,25 25,48 Q31,72 22,100 L0,100 Z"
                      fill={satYear === 2024 ? '#BFD3D6' : satYear === 2025 ? '#B6CDD1' : '#ACC6CB'}
                    />
                    <path
                      d="M26,0 L100,0 L100,100 L22,100 Q31,72 25,48 Q20,25 26,0 Z"
                      fill={satYear === 2024 ? '#DCE3D4' : satYear === 2025 ? '#D4DECB' : '#CBD8C2'}
                    />
                    {layers.crz && (
                      <path
                        d="M31,0 Q25,25 30,48 Q36,72 28,100"
                        fill="none"
                        stroke="#B86B14"
                        strokeWidth="0.6"
                        strokeDasharray="2 1.5"
                      />
                    )}
                    {layers.dpZone && (
                      <polygon
                        points="38,24 58,28 56,52 36,48"
                        fill="#1F7A4F"
                        fillOpacity="0.14"
                        stroke="#1F7A4F"
                        strokeWidth="0.5"
                      />
                    )}
                    <polygon
                      points="57,54 78,56 75,74 56,70"
                      fill="#133A2A"
                      fillOpacity="0.18"
                      stroke="#133A2A"
                      strokeWidth="0.6"
                      strokeDasharray="1.5 1"
                    />
                    {layers.water && (
                      <path
                        d="M92,15 Q70,35 55,44 Q42,52 28,55"
                        fill="none"
                        stroke="#2E7499"
                        strokeWidth="0.9"
                        strokeOpacity="0.65"
                      />
                    )}
                    {layers.power && (
                      <path
                        d="M40,0 L62,100"
                        fill="none"
                        stroke="#B5302A"
                        strokeWidth="0.5"
                        strokeDasharray="1 1.5"
                        strokeOpacity="0.65"
                      />
                    )}
                    <path d="M48,0 Q52,35 66,65 T82,100" fill="none" stroke="#7B857F" strokeWidth="0.8" />
                  </svg>

                  <div className="pointer-events-none absolute left-4 top-8 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#456B73]">
                    Arabian Sea
                  </div>

                  {filteredParcels.map((p) => {
                    const selected = p.id === activeMapParcel.id;
                    const dotColor =
                      p.litigationBadge === 'green'
                        ? 'bg-moss-600'
                        : p.litigationBadge === 'amber'
                        ? 'bg-ochre-600'
                        : 'bg-terracotta-600';
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedParcelId(p.id)}
                        style={{ left: `${p.mapPos.x}%`, top: `${p.mapPos.y}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border-2 px-3 py-1 text-[11px] font-bold shadow-md transition ${
                          selected
                            ? 'z-20 scale-110 border-white bg-forest-900 text-white'
                            : 'z-10 border-white bg-white text-ink-900 hover:scale-105'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <span className={`h-2 w-2 rounded-full ${dotColor}`} />
                          ₹{p.askingPriceCr.toFixed(1)} Cr
                        </span>
                      </button>
                    );
                  })}

                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3 rounded-xl border border-linen-300 bg-white/95 p-3 shadow-lg backdrop-blur-sm">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold text-forest-900">
                          {activeMapParcel.codeName}
                        </span>
                        <LitigationPill badge={activeMapParcel.litigationBadge} compact />
                        {activeMapParcel.isBulk && <NdaPill unlocked={false} />}
                      </div>
                      <p className="mt-0.5 truncate font-display text-sm font-bold text-ink-900">
                        {activeMapParcel.title}
                      </p>
                      <p className="text-[11px] text-ink-600 tabular-nums">
                        {formatArea(activeMapParcel.areaSqm, areaUnit)} · ₹{activeMapParcel.pricePerSqft}/sq.ft ·{' '}
                        <Clock className="inline h-3 w-3" /> {activeMapParcel.driveTimeMumbaiMin}m Mumbai
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openDetail(activeMapParcel.id)}
                      className="shrink-0 cursor-pointer rounded-lg bg-forest-900 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-800"
                    >
                      View Parcel
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-linen-300 bg-white px-4 py-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-ink-600">
                    <MapIcon className="h-3.5 w-3.5 text-forest-900" />
                    Satellite Imagery: <strong className="text-ink-900">{satYear}</strong>
                  </span>
                  <input
                    type="range"
                    min={2024}
                    max={2026}
                    step={1}
                    value={satYear}
                    onChange={(e) => setSatYear(Number(e.target.value))}
                    className="h-1.5 w-36 cursor-pointer accent-forest-900"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-2xl border border-linen-300 bg-white p-4">
                <h3 className="mb-3 font-display text-sm font-bold text-ink-900">
                  {filteredParcels.length} Verified Parcels
                </h3>
                <div className="space-y-2.5">
                  {filteredParcels.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => openDetail(p.id)}
                      className={`cursor-pointer rounded-xl border p-3 transition ${
                        p.id === activeMapParcel.id
                          ? 'border-forest-900 bg-moss-100/30'
                          : 'border-linen-200 bg-linen-50/50 hover:border-linen-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-[10px] font-semibold text-forest-800">
                            {p.codeName}
                          </span>
                          <p className="font-display text-sm font-bold text-ink-900">{p.title}</p>
                        </div>
                        <span className="rounded-md bg-forest-900 px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                          {p.matchScore}% match
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <LitigationPill badge={p.litigationBadge} compact />
                        <span className="text-xs font-semibold text-ink-900 tabular-nums">
                          ₹{p.askingPriceCr.toFixed(2)} Cr
                        </span>
                        <span className="text-[11px] text-ink-600 tabular-nums">
                          · {formatArea(p.areaSqm, areaUnit)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-linen-300 bg-white p-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-ink-900">
                    {CURATED_PROJECTS.length} Curated Plotted Projects
                  </h3>
                  <button
                    type="button"
                    onClick={() => onSwitchPortal('developers')}
                    className="cursor-pointer text-[11px] font-semibold text-forest-900 hover:underline"
                  >
                    See all →
                  </button>
                </div>
                <div className="divide-y divide-linen-200">
                  {CURATED_PROJECTS.slice(0, 4).map((proj) => (
                    <div
                      key={proj.id}
                      onClick={() => onSwitchPortal('developers')}
                      className="flex cursor-pointer items-center justify-between py-2 text-xs hover:bg-linen-50"
                    >
                      <div>
                        <p className="font-semibold text-ink-900">{proj.name}</p>
                        <p className="text-[11px] text-ink-600">
                          {proj.taluka} · {proj.plotsLeft} plots left
                        </p>
                      </div>
                      <span className="font-semibold text-forest-900 tabular-nums">
                        From ₹{proj.priceFromLakh} L
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* PROPERTY DETAIL & VERIFICATION */}
      {view === 'detail' && (
        <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
          <button
            type="button"
            onClick={() => setView('map')}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-forest-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Explore Map
          </button>

          <div className="rounded-2xl border border-linen-300 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-forest-900 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                    {selectedParcel.codeName}
                  </span>
                  <LitigationPill
                    badge={selectedParcel.litigationBadge}
                    disputes={selectedParcel.activeDisputes}
                  />
                  <span className="inline-flex items-center gap-1 rounded-full bg-linen-100 px-2.5 py-1 text-xs font-semibold text-ink-600">
                    <CheckCircle2 className="h-3.5 w-3.5 text-moss-600" />
                    {selectedParcel.tenureStatus}
                  </span>
                  <NdaPill unlocked={ndaUnlocked} />
                </div>
                <h1 className="font-display text-3xl font-bold text-ink-900">
                  {selectedParcel.title}
                </h1>
                <p className="text-sm text-ink-600">
                  {ndaUnlocked
                    ? selectedParcel.village
                    : selectedParcel.isBulk
                    ? 'Village Protected'
                    : selectedParcel.village}
                  , {selectedParcel.taluka}, {selectedParcel.district} · Verified{' '}
                  {selectedParcel.checkedDate}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                  Owner Asking Price
                </p>
                <p className="font-display text-3xl font-bold text-forest-900 tabular-nums">
                  ₹{selectedParcel.askingPriceCr.toFixed(2)} Cr
                </p>
                <p className="text-xs text-ink-600 tabular-nums">
                  ₹{selectedParcel.pricePerSqft}/sq.ft · {formatArea(selectedParcel.areaSqm, areaUnit)}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-linen-200 pt-4">
              <div className="flex items-center gap-1 rounded-lg border border-linen-300 bg-linen-50 p-0.5 text-[11px] font-semibold">
                {(['acre', 'guntha', 'hectare', 'sqft'] as AreaUnit[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setAreaUnit(u)}
                    className={`cursor-pointer rounded-md px-2.5 py-1 capitalize ${
                      areaUnit === u ? 'bg-white text-forest-900 shadow-xs' : 'text-ink-600'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowOtpModal(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-forest-900 px-4 py-2 text-xs font-semibold text-forest-900 hover:bg-forest-900/5"
                >
                  <Phone className="h-3.5 w-3.5" /> Private Masked Call
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNotify('Alibaug corridor report sent to your inbox. Advisor callback scheduled.');
                    setView('insights');
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-moss-600 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-800"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Request Market Brief
                </button>
                <button
                  type="button"
                  onClick={() => onSwitchPortal('farmhouse')}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-forest-900 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-800"
                >
                  Plan Farmhouse / Co-Own
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-linen-300 bg-white p-4">
              <p className="text-xs font-semibold text-ink-600">Satellite Area Match</p>
              <p className="mt-1 font-display text-2xl font-bold text-moss-600 tabular-nums">
                {selectedParcel.areaMatchPct}%
              </p>
              <p className="text-[11px] text-ink-400">Polygon vs 7/12 record</p>
            </div>
            <div className="rounded-xl border border-linen-300 bg-white p-4">
              <p className="text-xs font-semibold text-ink-600">7/12 Lineage Span</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink-900 tabular-nums">
                2004–2021
              </p>
              <p className="text-[11px] text-ink-400">{selectedParcel.lineage.length} verified mutations</p>
            </div>
            <div className="rounded-xl border border-linen-300 bg-white p-4">
              <p className="text-xs font-semibold text-ink-600">Multi-Court Status</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink-900 tabular-nums">
                {selectedParcel.activeDisputes} Active
              </p>
              <p className="text-[11px] text-ink-400">SC · Bombay HC · District</p>
            </div>
            <div className="rounded-xl border border-linen-300 bg-white p-4">
              <p className="text-xs font-semibold text-ink-600">Market Valuation Band</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink-900 tabular-nums">
                ₹{selectedParcel.bandLowSqft}–{selectedParcel.bandHighSqft}
              </p>
              <p className="text-[11px] text-ink-400">per sq.ft · RR ₹{selectedParcel.readyReckonerSqft}</p>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="rounded-2xl border border-linen-300 bg-white p-5">
                <h3 className="font-display text-sm font-bold text-ink-900">
                  Valuation Band vs Ready Reckoner Floor
                </h3>
                <div className="mt-6 pb-6 pt-2">
                  <div className="relative h-4 rounded-full bg-linen-200">
                    <div
                      style={{ left: `${bandStart}%`, width: `${bandWidth}%` }}
                      className="absolute bottom-0 top-0 rounded-full bg-moss-600/30 ring-1 ring-moss-600"
                    />
                    <div
                      style={{ left: `${rrPct}%` }}
                      className="absolute -top-1.5 h-7 w-0.5 -translate-x-1/2 bg-ink-600"
                    >
                      <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold text-ink-600 tabular-nums">
                        RR ₹{selectedParcel.readyReckonerSqft}
                      </span>
                    </div>
                    <div
                      style={{ left: `${askingPct}%` }}
                      className="absolute -top-2 h-8 w-3 -translate-x-1/2 rounded-full border-2 border-white bg-forest-900 shadow-md"
                    >
                      <span className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-forest-900 px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                        Ask ₹{selectedParcel.pricePerSqft}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-linen-300 bg-white p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-ink-900">
                    7/12 & Ferfar Lineage Timeline
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-600">
                    <Calendar className="h-3.5 w-3.5" /> 2004–2021
                  </span>
                </div>
                <div className="relative space-y-3 border-l-2 border-moss-600/30 pl-4">
                  {selectedParcel.lineage.map((ev) => (
                    <div key={ev.ferfarNo} className="relative">
                      <span className="absolute -left-[22px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-moss-600" />
                      <div className="rounded-xl border border-linen-200 bg-linen-50/70 p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-ink-900">
                            {ev.year} · {ev.event}
                          </span>
                          <span className="rounded bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-forest-800 ring-1 ring-linen-200">
                            {ev.ferfarNo}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-ink-600">{ev.summary}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div
                className={`rounded-2xl border p-5 ${
                  ndaUnlocked
                    ? 'border-moss-600/40 bg-moss-100/40'
                    : 'border-forest-900/20 bg-forest-900 text-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  {ndaUnlocked ? (
                    <Unlock className="h-4.5 w-4.5 text-moss-600" />
                  ) : (
                    <Lock className="h-4.5 w-4.5 text-emerald-300" />
                  )}
                  <h3 className="font-display text-sm font-bold">
                    {ndaUnlocked ? 'Private Data Room Unlocked' : 'Verified Private Vault'}
                  </h3>
                </div>
                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex justify-between gap-2 border-b border-current/10 pb-1.5">
                    <span className="opacity-75">Survey / Gat No.</span>
                    <span className="font-mono font-semibold">
                      {ndaUnlocked ? selectedParcel.gatNoFull : selectedParcel.gatNoMasked}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 border-b border-current/10 pb-1.5">
                    <span className="opacity-75">ULPIN (Bhu-Aadhaar)</span>
                    <span className="font-mono font-semibold">
                      {ndaUnlocked ? selectedParcel.ulpinFull : selectedParcel.ulpinMasked}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="opacity-75">7/12 Owner(s)</span>
                    <span className="text-right font-semibold">
                      {ndaUnlocked ? selectedParcel.ownerSummaryFull : selectedParcel.ownerSummaryMasked}
                    </span>
                  </div>
                </div>
                {!ndaUnlocked ? (
                  <button
                    type="button"
                    onClick={() => setShowNdaModal(true)}
                    className="mt-4 w-full cursor-pointer rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-forest-900 hover:bg-emerald-50"
                  >
                    Sign Digital NDA to Unlock Records
                  </button>
                ) : (
                  <p className="mt-3 rounded-lg bg-white px-3 py-2 text-[11px] font-medium text-moss-600">
                    Access active for 30 days. Watermarked 7/12, court orders & KML boundary available.
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-linen-300 bg-white p-5">
                <h3 className="mb-3 font-display text-sm font-bold text-ink-900">
                  Five-Point Verification Record
                </h3>
                <div className="space-y-2">
                  {selectedParcel.verifiedChecks.map((c) => (
                    <div
                      key={c.code}
                      className="flex items-start gap-2.5 rounded-xl border border-linen-200 bg-linen-50/60 p-2.5"
                    >
                      {c.status === 'pass' ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-moss-600" />
                      ) : (
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-ochre-600" />
                      )}
                      <div className="text-xs">
                        <p className="font-semibold text-ink-900">{c.label}</p>
                        <p className="mt-0.5 text-[11px] text-ink-600">{c.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* MARKET INSIGHTS */}
      {view === 'insights' && (
        <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-moss-600/30 bg-moss-100 px-4 py-3 text-xs">
            <div className="flex items-center gap-2.5 text-forest-950">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-moss-600 text-white">
                <PhoneCall className="h-3.5 w-3.5" />
              </div>
              <div>
                <p className="font-bold">Dedicated Land Advisor Assigned</p>
                <p className="text-[11px] text-forest-800">
                  Expect a private call within 15 minutes during business hours — no spam.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-linen-300 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ochre-100 px-3 py-1 text-[11px] font-semibold text-ochre-600">
                  <Sparkles className="h-3.5 w-3.5" /> Corridor Intelligence Brief
                </span>
                <h1 className="mt-2 font-display text-3xl font-bold text-ink-900">
                  Alibaug 10-Year Land Market Brief
                </h1>
                <p className="mt-1 text-xs text-ink-600">
                  Based on registered IGR Index-II deeds, official Ready Reckoner rates, and live buyer demand.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onNotify('Market brief shared on WhatsApp.')}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-moss-600 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-800"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp PDF
                </button>
                <button
                  type="button"
                  onClick={() => onNotify('Market brief emailed to your inbox.')}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-linen-300 bg-white px-4 py-2 text-xs font-semibold text-ink-900 hover:bg-linen-50"
                >
                  <Mail className="h-3.5 w-3.5" /> Email Brief
                </button>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl bg-linen-50 p-4 ring-1 ring-linen-200">
                <p className="text-[11px] text-ink-600">2026 Registered Median</p>
                <p className="font-display text-2xl font-bold text-forest-900 tabular-nums">₹318 / sf</p>
                <p className="text-[11px] font-semibold text-moss-600">+12.8% 10-yr CAGR</p>
              </div>
              <div className="rounded-xl bg-linen-50 p-4 ring-1 ring-linen-200">
                <p className="text-[11px] text-ink-600">Ready Reckoner Floor</p>
                <p className="font-display text-2xl font-bold text-ink-900 tabular-nums">₹142 / sf</p>
                <p className="text-[11px] text-ink-400">FY 2026 official table</p>
              </div>
              <div className="rounded-xl bg-linen-50 p-4 ring-1 ring-linen-200">
                <p className="text-[11px] text-ink-600">Active Buyers (30d)</p>
                <p className="font-display text-2xl font-bold text-ink-900 tabular-nums">2,140</p>
                <p className="text-[11px] text-ink-400">Verified corridor searches</p>
              </div>
              <div className="rounded-xl bg-linen-50 p-4 ring-1 ring-linen-200">
                <p className="text-[11px] text-ink-600">Avg. Closing Cycle</p>
                <p className="font-display text-2xl font-bold text-ink-900 tabular-nums">52 days</p>
                <p className="text-[11px] text-ink-400">Clear-title parcels</p>
              </div>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            <div className="rounded-2xl border border-linen-300 bg-white p-5 lg:col-span-7">
              <h3 className="font-display text-sm font-bold text-ink-900">
                10-Year Price Trajectory (₹ / sq.ft)
              </h3>
              <div className="mt-4 h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={ALIBAUG_RATE_TREND} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="buyerIgr" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#133A2A" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#133A2A" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="buyerRr" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#B86B14" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#B86B14" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E6E1D7" />
                    <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#4A544E' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#4A544E' }} />
                    <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E0DAD0', fontSize: 12 }} />
                    <Area type="monotone" dataKey="igrMedian" name="Registered Median" stroke="#133A2A" strokeWidth={2.5} fill="url(#buyerIgr)" />
                    <Area type="monotone" dataKey="readyReckoner" name="Ready Reckoner" stroke="#B86B14" strokeWidth={2} fill="url(#buyerRr)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-2xl border border-linen-300 bg-white p-5">
                <h3 className="mb-3 inline-flex items-center gap-1.5 font-display text-sm font-bold text-ink-900">
                  <TrainFront className="h-4 w-4 text-forest-900" /> Key Growth Catalysts
                </h3>
                <div className="space-y-3 text-xs">
                  <div className="rounded-xl bg-linen-50 p-3">
                    <p className="font-bold text-ink-900">Atal Setu (MTHL) Access</p>
                    <p className="mt-0.5 text-ink-600">Cuts South Mumbai → Alibaug belt travel dramatically.</p>
                  </div>
                  <div className="rounded-xl bg-linen-50 p-3">
                    <p className="font-bold text-ink-900">Mandwa Ro-Ro Ferry</p>
                    <p className="mt-0.5 text-ink-600">Sustains year-round weekend & NRI villa demand.</p>
                  </div>
                  <div className="rounded-xl bg-linen-50 p-3">
                    <p className="font-bold text-ink-900">Virar–Alibaug Corridor</p>
                    <p className="mt-0.5 text-ink-600">Medium-term spillover across Pen & Zirad belts.</p>
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2 rounded-xl border border-ochre-600/25 bg-ochre-100/60 px-4 py-3 text-[11px] text-ochre-600">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <p>Rates and projections are indicative historical benchmarks, not promised returns.</p>
              </div>
            </div>
          </div>
        </main>
      )}

      <ProductFooter portal="buyers" onSwitchPortal={onSwitchPortal} />

      {/* NDA Modal */}
      {showNdaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-ink-900">Digital NDA Signature</h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-600">
              Sign securely via Aadhaar e-sign to unlock the survey number, ULPIN, owner names, and
              certified court orders for <strong>{selectedParcel.codeName}</strong> for 30 days.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNdaModal(false)}
                className="cursor-pointer rounded-lg border border-linen-300 px-4 py-2 text-xs font-semibold text-ink-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setNdaUnlockedIds((prev) => ({ ...prev, [selectedParcel.id]: true }));
                  setShowNdaModal(false);
                  onNotify(`Data room unlocked for ${selectedParcel.codeName}.`);
                }}
                className="cursor-pointer rounded-lg bg-forest-900 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-800"
              >
                Verify & Sign NDA
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Masked Call Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-ink-900">Private Masked Call</h3>
            <p className="mt-2 text-xs text-ink-600">
              Verify your mobile via OTP. We connect you through a temporary virtual number so your
              real phone number stays completely private.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowOtpModal(false)}
                className="cursor-pointer rounded-lg border border-linen-300 px-4 py-2 text-xs font-semibold text-ink-600"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowOtpModal(false);
                  onNotify('Connected via private number +91-22-4890-XX12.');
                }}
                className="cursor-pointer rounded-lg bg-moss-600 px-4 py-2 text-xs font-semibold text-white"
              >
                Verify & Call
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
