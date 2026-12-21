import React from 'react';
import {
  CheckCircle2,
  FileText,
  Lock,
  Phone,
  Satellite,
  Scale,
  ShieldCheck,
  Sparkles,
  Unlock,
  AlertTriangle,
  Calendar,
} from 'lucide-react';
import { AreaUnit, Parcel, ScreenId } from '../types';
import { formatArea } from '../data/mockData';
import { LitigationPill, NdaPill } from '../components/TrustBadge';

interface Props {
  parcel: Parcel;
  areaUnit: AreaUnit;
  setAreaUnit: (u: AreaUnit) => void;
  ndaUnlocked: boolean;
  onUnlockNda: () => void;
  onNavigate: (s: ScreenId) => void;
  onNotify: (msg: string) => void;
  phoneMode: boolean;
}

export function Screen03Verification({
  parcel,
  areaUnit,
  setAreaUnit,
  ndaUnlocked,
  onUnlockNda,
  onNavigate,
  onNotify,
  phoneMode,
}: Props) {
  const [showNdaModal, setShowNdaModal] = React.useState(false);
  const [otpModal, setOtpModal] = React.useState(false);

  const bandMax = Math.max(parcel.bandHighSqft + 60, parcel.pricePerSqft + 40);
  const askingPct = Math.min(96, Math.max(4, (parcel.pricePerSqft / bandMax) * 100));
  const rrPct = Math.min(96, Math.max(4, (parcel.readyReckonerSqft / bandMax) * 100));
  const bandStart = (parcel.bandLowSqft / bandMax) * 100;
  const bandWidth = ((parcel.bandHighSqft - parcel.bandLowSqft) / bandMax) * 100;

  return (
    <div className="space-y-4">
      {/* Header Card */}
      <div className="rounded-2xl border border-linen-300 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-forest-900 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                {parcel.codeName}
              </span>
              <LitigationPill badge={parcel.litigationBadge} disputes={parcel.activeDisputes} />
              <span className="inline-flex items-center gap-1 rounded-full bg-linen-100 px-2.5 py-1 text-xs font-semibold text-ink-600">
                <CheckCircle2 className="h-3.5 w-3.5 text-moss-600" />
                {parcel.tenureStatus}
              </span>
              <NdaPill unlocked={ndaUnlocked} />
            </div>

            <h2 className="font-display text-2xl font-bold text-ink-900">{parcel.title}</h2>
            <p className="text-sm text-ink-600">
              {ndaUnlocked ? parcel.village : parcel.isBulk ? 'Village NDA Protected' : parcel.village},{' '}
              {parcel.taluka}, {parcel.district} · Checked {parcel.checkedDate}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">
              Asking Price (Owner Set)
            </p>
            <p className="font-display text-3xl font-bold text-forest-900 tabular-nums">
              ₹{parcel.askingPriceCr.toFixed(2)} Cr
            </p>
            <p className="text-xs text-ink-600 tabular-nums">
              ₹{parcel.pricePerSqft}/sq.ft · {formatArea(parcel.areaSqm, areaUnit)}
            </p>
          </div>
        </div>

        {/* Unit Bar + Primary Actions */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-linen-200 pt-4">
          <div className="flex items-center gap-1 rounded-lg border border-linen-300 bg-linen-50 p-0.5 text-[11px] font-semibold">
            {(['acre', 'guntha', 'hectare', 'sqft'] as AreaUnit[]).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setAreaUnit(u)}
                className={`cursor-pointer rounded-md px-2.5 py-1 capitalize transition ${
                  areaUnit === u
                    ? 'bg-white text-forest-900 shadow-xs'
                    : 'text-ink-600 hover:text-ink-900'
                }`}
              >
                {u}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setOtpModal(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-forest-900 px-3.5 py-2 text-xs font-semibold text-forest-900 transition hover:bg-forest-900/5"
            >
              <Phone className="h-3.5 w-3.5" />
              Masked Call (CF-02)
            </button>
            <button
              type="button"
              onClick={() => {
                onNotify('Engine B triggered: AI Micro-Market Brief queued (< 5 min) & CRM callback alerted.');
                onNavigate('report');
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-moss-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-forest-800"
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI Research Report
            </button>
            <button
              type="button"
              onClick={() => onNavigate('farmhouse')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-forest-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-forest-800"
            >
              Build Farmhouse / Co-Own
            </button>
          </div>
        </div>
      </div>

      {/* 4 Trust Layer Metrics */}
      <div className={`grid gap-3 ${phoneMode ? 'grid-cols-2' : 'md:grid-cols-4'}`}>
        <div className="rounded-xl border border-linen-300 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-600">
            <span>Satellite Area Match</span>
            <Satellite className="h-4 w-4 text-moss-600" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-moss-600 tabular-nums">
            {parcel.areaMatchPct}%
          </p>
          <p className="mt-0.5 text-[11px] text-ink-400 tabular-nums">
            KML {formatArea(parcel.computedAreaSqm, areaUnit)} vs 7/12
          </p>
        </div>

        <div className="rounded-xl border border-linen-300 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-600">
            <span>7/12 Lineage Span</span>
            <FileText className="h-4 w-4 text-forest-900" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-ink-900 tabular-nums">
            2004–2021
          </p>
          <p className="mt-0.5 text-[11px] text-ink-400">
            {parcel.lineage.length} verified ferfar mutations
          </p>
        </div>

        <div className="rounded-xl border border-linen-300 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-600">
            <span>Multi-Court Check</span>
            <Scale className="h-4 w-4 text-moss-600" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-ink-900 tabular-nums">
            {parcel.activeDisputes} Active
          </p>
          <p className="mt-0.5 text-[11px] text-ink-400">{parcel.courtsCovered.join(' · ')}</p>
        </div>

        <div className="rounded-xl border border-linen-300 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-600">
            <span>Buyer Valuation Band</span>
            <ShieldCheck className="h-4 w-4 text-ochre-600" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-ink-900 tabular-nums">
            ₹{parcel.bandLowSqft}–{parcel.bandHighSqft}
          </p>
          <p className="mt-0.5 text-[11px] text-ink-400 tabular-nums">
            per sq.ft · RR floor ₹{parcel.readyReckonerSqft}
          </p>
        </div>
      </div>

      {/* Main Split: Lineage + Valuation + NDA Gate */}
      <div className={`grid gap-4 ${phoneMode ? 'grid-cols-1' : 'lg:grid-cols-12'}`}>
        {/* Left: 7/12 Lineage & 5 Verified Checks */}
        <div className={`space-y-4 ${phoneMode ? '' : 'lg:col-span-7'}`}>
          {/* Valuation Band Bar */}
          <div className="rounded-xl border border-linen-300 bg-white p-4">
            <h3 className="font-display text-sm font-bold text-ink-900">
              Valuation Band vs Ready Reckoner Floor
            </h3>
            <div className="mt-5 pb-6 pt-2">
              <div className="relative h-4 rounded-full bg-linen-200">
                <div
                  style={{ left: `${bandStart}%`, width: `${bandWidth}%` }}
                  className="absolute bottom-0 top-0 rounded-full bg-moss-600/30 ring-1 ring-moss-600"
                />
                {/* Ready reckoner */}
                <div
                  style={{ left: `${rrPct}%` }}
                  className="absolute -top-1.5 h-7 w-0.5 -translate-x-1/2 bg-ink-600"
                >
                  <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold text-ink-600 tabular-nums">
                    RR ₹{parcel.readyReckonerSqft}
                  </span>
                </div>
                {/* Asking */}
                <div
                  style={{ left: `${askingPct}%` }}
                  className="absolute -top-2 h-8 w-3 -translate-x-1/2 rounded-full border-2 border-white bg-forest-900 shadow-md"
                >
                  <span className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-forest-900 px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                    Ask ₹{parcel.pricePerSqft}
                  </span>
                </div>
              </div>
              <div className="mt-7 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-600">
                <span>Source: IGR Index-II registered sales & Engine C buyer band</span>
                <span className="font-medium text-moss-600">Indicative only · Not a guarantee</span>
              </div>
            </div>
          </div>

          {/* 7/12 Lineage Timeline */}
          <div className="rounded-xl border border-linen-300 bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-ink-900">
                7/12 & Ferfar Lineage Timeline (Engine A OCR)
              </h3>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-600">
                <Calendar className="h-3.5 w-3.5" /> 2004–2021
              </span>
            </div>
            <div className="relative space-y-3 border-l-2 border-moss-600/30 pl-4">
              {parcel.lineage.map((ev) => (
                <div key={ev.ferfarNo} className="relative">
                  <span className="absolute -left-[22px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-moss-600" />
                  <div className="rounded-lg border border-linen-200 bg-linen-50/70 p-2.5">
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

        {/* Right: NDA Gate & 5 Checks */}
        <div className={`space-y-4 ${phoneMode ? '' : 'lg:col-span-5'}`}>
          {/* NDA Gate Panel */}
          <div
            className={`relative overflow-hidden rounded-xl border p-4 ${
              ndaUnlocked
                ? 'border-moss-600/40 bg-moss-100/40'
                : 'border-forest-900/25 bg-forest-900 text-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {ndaUnlocked ? (
                  <Unlock className="h-4.5 w-4.5 text-moss-600" />
                ) : (
                  <Lock className="h-4.5 w-4.5 text-emerald-300" />
                )}
                <h3
                  className={`font-display text-sm font-bold ${
                    ndaUnlocked ? 'text-ink-900' : 'text-white'
                  }`}
                >
                  {ndaUnlocked ? 'Data Room Unlocked (30-Day Grant)' : 'NDA-Gated Parcel Identity'}
                </h3>
              </div>
              <span
                className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                  ndaUnlocked ? 'bg-white text-moss-600' : 'bg-white/15 text-emerald-100'
                }`}
              >
                Postgres RLS
              </span>
            </div>

            <div className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between gap-2 border-b border-current/10 pb-1.5">
                <span className="opacity-75">Survey / Gat No.</span>
                <span className="font-mono font-semibold">
                  {ndaUnlocked ? parcel.gatNoFull : parcel.gatNoMasked}
                </span>
              </div>
              <div className="flex justify-between gap-2 border-b border-current/10 pb-1.5">
                <span className="opacity-75">ULPIN (Bhu-Aadhaar)</span>
                <span className="font-mono font-semibold">
                  {ndaUnlocked ? parcel.ulpinFull : parcel.ulpinMasked}
                </span>
              </div>
              <div className="flex justify-between gap-2 pb-1">
                <span className="opacity-75">7/12 Owner(s)</span>
                <span className="text-right font-semibold">
                  {ndaUnlocked ? parcel.ownerSummaryFull : parcel.ownerSummaryMasked}
                </span>
              </div>
            </div>

            {!ndaUnlocked ? (
              <button
                type="button"
                onClick={() => setShowNdaModal(true)}
                className="mt-4 w-full cursor-pointer rounded-lg bg-white px-4 py-2 text-xs font-bold text-forest-900 transition hover:bg-emerald-50"
              >
                Sign Aadhaar e-Sign NDA (Leegality) to Unlock
              </button>
            ) : (
              <p className="mt-3 rounded-lg bg-white px-3 py-2 text-[11px] font-medium text-moss-600">
                Certified court order PDFs, signed 7/12 & KML boundary unlocked with burned-in viewer watermark.
              </p>
            )}
          </div>

          {/* 5 Team Verification Checks */}
          <div className="rounded-xl border border-linen-300 bg-white p-4">
            <h3 className="mb-2.5 font-display text-sm font-bold text-ink-900">
              “What We Checked” — 5 Verification Gates
            </h3>
            <div className="space-y-2">
              {parcel.verifiedChecks.map((c) => (
                <div
                  key={c.code}
                  className="flex items-start gap-2.5 rounded-lg border border-linen-200 bg-linen-50/60 p-2.5"
                >
                  {c.status === 'pass' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-moss-600" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-ochre-600" />
                  )}
                  <div className="min-w-0 flex-1 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="font-semibold text-ink-900">{c.label}</span>
                      <span className="text-[10px] font-medium text-ink-400">{c.source}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-ink-600">{c.note}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-ink-400">
              NF-22: Litigation badge reflects courts checked ({parcel.courtsCovered.join(', ')}) on{' '}
              {parcel.checkedDate}. Not a legal guarantee.
            </p>
          </div>
        </div>
      </div>

      {/* NDA Modal */}
      {showNdaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-2 text-forest-900">
              <Lock className="h-5 w-5" />
              <h3 className="font-display text-lg font-bold">Leegality Aadhaar e-Sign NDA</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-600">
              Signing creates an active <code className="rounded bg-linen-100 px-1">data_room_grant</code> row
              (valid 30 days) for <strong>{parcel.codeName}</strong>. Raw files are never served; every
              page carries a dynamic watermark with your name, company, date and IP.
            </p>
            <div className="mt-4 rounded-xl border border-linen-200 bg-linen-50 p-3 text-xs text-ink-600">
              <p><strong>Mandate:</strong> {parcel.codeName}</p>
              <p><strong>Courts covered:</strong> Supreme Court, Bombay HC, Raigad Dist.</p>
              <p><strong>DPDP Consent:</strong> Purpose-specific · Aadhaar last 4 digits only</p>
            </div>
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
                  onUnlockNda();
                  setShowNdaModal(false);
                  onNotify(`NDA signed via Leegality! Data room unlocked for ${parcel.codeName}.`);
                }}
                className="cursor-pointer rounded-lg bg-forest-900 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-800"
              >
                Simulate Aadhaar OTP & Sign
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Masked Call OTP Modal */}
      {otpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-ink-900">
              Masked Call Relay (CF-02)
            </h3>
            <p className="mt-2 text-xs text-ink-600">
              Verify your mobile via OTP. Our telephony relay assigns a virtual number valid for{' '}
              <strong>7 days</strong> so neither buyer nor owner sees each other’s real phone number.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOtpModal(false)}
                className="cursor-pointer rounded-lg border border-linen-300 px-4 py-2 text-xs font-semibold text-ink-600"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setOtpModal(false);
                  onNotify('Virtual number +91-22-4890-XX12 assigned · Call logged to Zoho CRM.');
                }}
                className="cursor-pointer rounded-lg bg-moss-600 px-4 py-2 text-xs font-semibold text-white"
              >
                Verify OTP & Connect
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
