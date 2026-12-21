import React from 'react';
import {
  Bell,
  Building2,
  Check,
  Filter,
  Layers,
  Map as MapIcon,
  ShieldCheck,
  SlidersHorizontal,
  Video,
  Clock,
} from 'lucide-react';
import { AreaUnit, ScreenId } from '../types';
import { CURATED_PROJECTS, PARCELS, formatArea } from '../data/mockData';
import { LitigationPill, NdaPill } from '../components/TrustBadge';

interface Props {
  searchQuery: string;
  areaUnit: AreaUnit;
  setAreaUnit: (u: AreaUnit) => void;
  onSelectParcel: (id: string) => void;
  onNavigate: (s: ScreenId) => void;
  onNotify: (msg: string) => void;
  phoneMode: boolean;
}

export function Screen02Map({
  searchQuery,
  areaUnit,
  setAreaUnit,
  onSelectParcel,
  onNavigate,
  onNotify,
  phoneMode,
}: Props) {
  const [regionMode, setRegionMode] = React.useState<'konkan' | 'maharashtra'>('konkan');
  const [greenOnly, setGreenOnly] = React.useState(false);
  const [droneOnly, setDroneOnly] = React.useState(false);
  const [maxBudgetCr, setMaxBudgetCr] = React.useState(45);
  const [layers, setLayers] = React.useState({
    dpZone: true,
    crz: true,
    water: false,
    power: false,
  });
  const [satYear, setSatYear] = React.useState(2026);
  const [activePinId, setActivePinId] = React.useState(PARCELS[0].id);

  const filteredParcels = PARCELS.filter((p) => {
    if (greenOnly && p.litigationBadge !== 'green') return false;
    if (droneOnly && !p.hasDroneTour) return false;
    if (p.askingPriceCr > maxBudgetCr) return false;
    return true;
  });

  const activeParcel =
    filteredParcels.find((p) => p.id === activePinId) || filteredParcels[0] || PARCELS[0];

  return (
    <div className="space-y-4">
      {/* 5-Point Match Filter Bar */}
      <div className="rounded-xl border border-linen-300 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest-900 text-white">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-sm font-bold text-ink-900">
                5-Point Match Filter · Engine B
              </h2>
              <p className="text-[11px] text-ink-600">
                {searchQuery
                  ? `AI parsed query: “${searchQuery}”`
                  : 'Location · Budget · Land Type · Area · Legal Clarity'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Unit Switch */}
            <div className="flex items-center rounded-lg border border-linen-300 bg-linen-50 p-0.5 text-[11px] font-semibold">
              {(['acre', 'guntha', 'hectare', 'sqft'] as AreaUnit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setAreaUnit(u)}
                  className={`cursor-pointer rounded-md px-2 py-1 capitalize transition ${
                    areaUnit === u
                      ? 'bg-white text-forest-900 shadow-xs'
                      : 'text-ink-600 hover:text-ink-900'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                onNotify('Saved search alert active (CF-01) — WhatsApp & Email on new matches.')
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-forest-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-forest-800"
            >
              <Bell className="h-3.5 w-3.5" />
              Save Search Alert
            </button>
          </div>
        </div>

        <div className={`mt-4 grid gap-3 ${phoneMode ? 'grid-cols-1' : 'sm:grid-cols-2 lg:grid-cols-5'}`}>
          <div className="rounded-lg border border-linen-200 bg-linen-50 px-3 py-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">
              1. Corridor
            </span>
            <p className="text-xs font-semibold text-ink-900">Alibaug · Raigad</p>
          </div>
          <div className="rounded-lg border border-linen-200 bg-linen-50 px-3 py-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">
                2. Budget Max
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
          <div className="rounded-lg border border-linen-200 bg-linen-50 px-3 py-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">
              3. Land Type
            </span>
            <p className="text-xs font-semibold text-ink-900">Konkan · NA · Bulk</p>
          </div>
          <button
            type="button"
            onClick={() => setDroneOnly((d) => !d)}
            className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-left transition ${
              droneOnly
                ? 'border-forest-800 bg-forest-900/5 text-forest-900'
                : 'border-linen-200 bg-linen-50 text-ink-600'
            }`}
          >
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-ink-400">
                4. Media (CF-12)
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
            className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-left transition ${
              greenOnly
                ? 'border-moss-600 bg-moss-100 text-moss-600'
                : 'border-linen-200 bg-linen-50 text-ink-600'
            }`}
          >
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-ink-400">
                5. Legal Clarity
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold">
                <ShieldCheck className="h-3.5 w-3.5" /> Green badge only
              </span>
            </div>
            {greenOnly && <Check className="h-4 w-4 text-moss-600" />}
          </button>
        </div>
      </div>

      {/* Main Split View: Map + Results */}
      <div className={`grid gap-4 ${phoneMode ? 'grid-cols-1' : 'lg:grid-cols-12'}`}>
        {/* Interactive Vector Map Surface */}
        <div className={phoneMode ? '' : 'lg:col-span-7'}>
          <div className="relative flex h-[430px] flex-col overflow-hidden rounded-2xl border border-linen-300 bg-[#E6ECE5] shadow-xs">
            {/* Map Top Controls */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-forest-900/10 bg-white/90 px-3 py-2 backdrop-blur-sm">
              <div className="flex items-center gap-1 rounded-lg bg-linen-100 p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setRegionMode('konkan')}
                  className={`cursor-pointer rounded-md px-2.5 py-1 transition ${
                    regionMode === 'konkan'
                      ? 'bg-forest-900 text-white'
                      : 'text-ink-600 hover:text-ink-900'
                  }`}
                >
                  Konkan Coast
                </button>
                <button
                  type="button"
                  onClick={() => setRegionMode('maharashtra')}
                  className={`cursor-pointer rounded-md px-2.5 py-1 transition ${
                    regionMode === 'maharashtra'
                      ? 'bg-forest-900 text-white'
                      : 'text-ink-600 hover:text-ink-900'
                  }`}
                >
                  All Maharashtra
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="inline-flex items-center gap-1 font-semibold text-ink-600">
                  <Layers className="h-3.5 w-3.5" /> CF-09:
                </span>
                {[
                  ['dpZone', 'DP Zone'],
                  ['crz', 'CRZ Line'],
                  ['water', 'Water'],
                  ['power', '33kV Power'],
                ].map(([key, label]) => {
                  const k = key as keyof typeof layers;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setLayers((prev) => ({ ...prev, [k]: !prev[k] }))}
                      className={`cursor-pointer rounded-full border px-2 py-0.5 font-medium transition ${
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

            {/* Map Canvas */}
            <div className="relative flex-1 overflow-hidden">
              {/* Simulated coastal terrain SVG */}
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full">
                {/* Arabian Sea */}
                <path
                  d="M0,0 L26,0 Q20,25 25,48 Q31,72 22,100 L0,100 Z"
                  fill={satYear === 2024 ? '#BFD3D6' : satYear === 2025 ? '#B6CDD1' : '#ACC6CB'}
                />
                {/* Land base */}
                <path
                  d="M26,0 L100,0 L100,100 L22,100 Q31,72 25,48 Q20,25 26,0 Z"
                  fill={satYear === 2024 ? '#DCE3D4' : satYear === 2025 ? '#D4DECB' : '#CBD8C2'}
                />
                {/* CRZ buffer line */}
                {layers.crz && (
                  <path
                    d="M31,0 Q25,25 30,48 Q36,72 28,100"
                    fill="none"
                    stroke="#B86B14"
                    strokeWidth="0.6"
                    strokeDasharray="2 1.5"
                  />
                )}
                {/* DP Zone polygon */}
                {layers.dpZone && (
                  <polygon
                    points="38,24 58,28 56,52 36,48"
                    fill="#1F7A4F"
                    fillOpacity="0.13"
                    stroke="#1F7A4F"
                    strokeWidth="0.5"
                  />
                )}
                {/* Bulk shaded zone */}
                <polygon
                  points="57,54 78,56 75,74 56,70"
                  fill="#133A2A"
                  fillOpacity="0.18"
                  stroke="#133A2A"
                  strokeWidth="0.6"
                  strokeDasharray="1.5 1"
                />
                {/* Water layer */}
                {layers.water && (
                  <path
                    d="M92,15 Q70,35 55,44 Q42,52 28,55"
                    fill="none"
                    stroke="#2E7499"
                    strokeWidth="0.9"
                    strokeOpacity="0.65"
                  />
                )}
                {/* Power line */}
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
                {/* Highway */}
                <path
                  d="M48,0 Q52,35 66,65 T82,100"
                  fill="none"
                  stroke="#7B857F"
                  strokeWidth="0.8"
                />
              </svg>

              {/* Water & corridor labels */}
              <div className="pointer-events-none absolute left-4 top-8 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#456B73]">
                Arabian Sea
              </div>
              <div className="pointer-events-none absolute right-6 top-6 rounded bg-white/75 px-2 py-0.5 text-[10px] font-semibold text-ink-600 backdrop-blur-xs">
                {regionMode === 'konkan' ? 'Mandwa – Alibaug Belt' : 'Raigad · Ratnagiri · Sindhudurg'}
              </div>

              {/* Interactive Pins */}
              {filteredParcels.map((p) => {
                const selected = p.id === activeParcel.id;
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
                    onClick={() => setActivePinId(p.id)}
                    style={{ left: `${p.mapPos.x}%`, top: `${p.mapPos.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border-2 px-2.5 py-1 text-[11px] font-bold shadow-md transition ${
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

              {/* Floating Selected Pin Card */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3 rounded-xl border border-linen-300 bg-white/95 p-3 shadow-lg backdrop-blur-sm">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-forest-900">
                      {activeParcel.codeName}
                    </span>
                    <LitigationPill badge={activeParcel.litigationBadge} compact />
                    {activeParcel.isBulk && <NdaPill unlocked={false} />}
                  </div>
                  <p className="mt-0.5 truncate font-display text-sm font-bold text-ink-900">
                    {activeParcel.title}
                  </p>
                  <p className="text-[11px] text-ink-600 tabular-nums">
                    {formatArea(activeParcel.areaSqm, areaUnit)} · ₹{activeParcel.pricePerSqft}/sq.ft ·{' '}
                    <span className="inline-flex items-center gap-0.5">
                      <Clock className="inline h-3 w-3" /> {activeParcel.driveTimeMumbaiMin} min Mumbai
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectParcel(activeParcel.id);
                    onNavigate('verification');
                  }}
                  className="shrink-0 cursor-pointer rounded-lg bg-forest-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-forest-800"
                >
                  Inspect Card
                </button>
              </div>
            </div>

            {/* Satellite Year Slider */}
            <div className="flex items-center justify-between border-t border-linen-300 bg-white px-4 py-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-ink-600">
                <MapIcon className="h-3.5 w-3.5 text-forest-900" />
                Satellite History (Sentinel-2): <strong className="text-ink-900">{satYear}</strong>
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

        {/* Right Column: 3 Verified Parcels + 5 Live Projects */}
        <div className={`space-y-4 ${phoneMode ? '' : 'lg:col-span-5'}`}>
          <div className="rounded-xl border border-linen-300 bg-white p-3.5">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-ink-900">
                {filteredParcels.length} Verified Parcels Matched
              </h3>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-moss-600">
                <Filter className="h-3 w-3" /> Ranked by intent fit
              </span>
            </div>

            <div className="space-y-2.5">
              {filteredParcels.map((p) => (
                <div
                  key={p.id}
                  onClick={() => {
                    setActivePinId(p.id);
                    onSelectParcel(p.id);
                  }}
                  className={`cursor-pointer rounded-xl border p-3 transition ${
                    p.id === activeParcel.id
                      ? 'border-forest-900 bg-moss-100/35'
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
                      {p.matchScore}%
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <LitigationPill badge={p.litigationBadge} compact />
                    <span className="text-[11px] font-semibold text-ink-900 tabular-nums">
                      ₹{p.askingPriceCr.toFixed(2)} Cr
                    </span>
                    <span className="text-[11px] text-ink-600 tabular-nums">
                      · {formatArea(p.areaSqm, areaUnit)}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {p.matchReasons.map((r) => (
                      <span
                        key={r}
                        className="rounded bg-white px-2 py-0.5 text-[10px] font-medium text-ink-600 ring-1 ring-linen-200"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-linen-300 bg-white p-3.5">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-ink-900">
                <Building2 className="h-4 w-4 text-forest-900" />
                {CURATED_PROJECTS.length} Live Curated Projects
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="cursor-pointer text-[11px] font-semibold text-forest-900 hover:underline"
              >
                View all
              </button>
            </div>
            <div className="divide-y divide-linen-200">
              {CURATED_PROJECTS.map((proj) => (
                <div
                  key={proj.id}
                  onClick={() => onNavigate('projects')}
                  className="flex cursor-pointer items-center justify-between py-2 text-xs hover:bg-linen-50"
                >
                  <div>
                    <p className="font-semibold text-ink-900">{proj.name}</p>
                    <p className="text-[11px] text-ink-600">
                      {proj.taluka} · {proj.plotsLeft}/{proj.plotsTotal} plots left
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
    </div>
  );
}
