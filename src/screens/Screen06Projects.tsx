import React from 'react';
import {
  Building2,
  Car,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Send,
  AlertTriangle,
} from 'lucide-react';
import { CURATED_PROJECTS } from '../data/mockData';

interface Props {
  onNotify: (msg: string) => void;
  phoneMode: boolean;
}

export function Screen06Projects({ onNotify, phoneMode }: Props) {
  const [devName, setDevName] = React.useState('');
  const [location, setLocation] = React.useState('Alibaug / Konkan');
  const [landArea, setLandArea] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!devName.trim()) return;
    setSubmitted(true);
    onNotify(`Developer intake "${devName}" routed to Zoho CRM (PJ-02).`);
    setDevName('');
    setLandArea('');
    setPhone('');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-moss-600">
            M19 & CF-08 · Curated Developer Hub
          </p>
          <h2 className="font-display text-2xl font-bold text-ink-900">
            {CURATED_PROJECTS.length} curated farmhouse & plotted projects
          </h2>
          <p className="mt-1 text-xs text-ink-600">
            Every project displays MahaRERA, NA order, layout approval, and GPS-verified cab visit availability.
          </p>
        </div>
      </div>

      {/* 5 Project Cards */}
      <div className={`grid gap-4 ${phoneMode ? 'grid-cols-1' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
        {CURATED_PROJECTS.map((proj) => {
          const soldPct = Math.round(((proj.plotsTotal - proj.plotsLeft) / proj.plotsTotal) * 100);
          return (
            <div
              key={proj.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-linen-300 bg-white shadow-xs transition hover:shadow-md"
            >
              <div className={`relative h-28 ${proj.accentColor} p-4 text-white`}>
                <div className="topo-grid absolute inset-0 opacity-20" />
                <div className="relative flex h-full flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-xs">
                      {proj.status}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold">
                      <MapPin className="h-3 w-3" /> {proj.taluka}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold leading-tight">{proj.name}</h3>
                    <p className="text-[11px] text-white/80">{proj.corridor}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-baseline justify-between border-b border-linen-200 pb-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-ink-400">Price From</p>
                    <p className="font-display text-xl font-bold text-forest-900 tabular-nums">
                      ₹{proj.priceFromLakh} L
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-wider text-ink-400">Plot Size</p>
                    <p className="text-xs font-semibold text-ink-900">{proj.plotSizeRange}</p>
                  </div>
                </div>

                {/* Inventory bar */}
                <div className="mt-3">
                  <div className="flex justify-between text-[11px] font-medium">
                    <span className="text-ink-600">
                      {proj.plotsLeft} of {proj.plotsTotal} plots available
                    </span>
                    <span className="text-forest-900 tabular-nums">{soldPct}% booked</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-linen-200">
                    <div
                      style={{ width: `${soldPct}%` }}
                      className="h-full rounded-full bg-forest-900"
                    />
                  </div>
                </div>

                {/* Compliance Badges */}
                <div className="mt-3 space-y-1.5 rounded-lg bg-linen-50 p-2.5 text-[11px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-600">MahaRERA</span>
                    <span className="font-mono font-semibold text-ink-900">{proj.reraNo}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-600">NA Order</span>
                    <span className="font-mono text-[10px] font-semibold text-ink-900">
                      {proj.naOrderNo}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-600">Title Status</span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        proj.titleStatus === 'Clear · Verified'
                          ? 'text-moss-600'
                          : 'text-ochre-600'
                      }`}
                    >
                      {proj.titleStatus === 'Clear · Verified' ? (
                        <ShieldCheck className="h-3 w-3" />
                      ) : (
                        <AlertTriangle className="h-3 w-3" />
                      )}
                      {proj.titleStatus}
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1">
                  {proj.highlights.map((h) => (
                    <span
                      key={h}
                      className="rounded bg-white px-2 py-0.5 text-[10px] font-medium text-ink-600 ring-1 ring-linen-200"
                    >
                      {h}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      onNotify(`Cab site visit requested for ${proj.name} (GPS check-in proof enabled).`)
                    }
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-forest-900 px-3 py-2 text-xs font-semibold text-white hover:bg-forest-800"
                  >
                    <Car className="h-3.5 w-3.5" />
                    {proj.hasCabVisit ? 'Book Cab Visit' : 'Register Interest'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Developer Intake Form Card */}
        <div className="rounded-2xl border-2 border-dashed border-forest-900/30 bg-white p-5">
          <div className="flex items-center gap-2 text-forest-900">
            <Building2 className="h-5 w-5" />
            <h3 className="font-display text-base font-bold">List Your Project (PJ-02)</h3>
          </div>
          <p className="mt-1 text-xs text-ink-600">
            For large landowners & developers. Routed straight to Zoho CRM with Land Desk verification.
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <div>
              <label className="text-[11px] font-semibold text-ink-600">
                Developer / Project Name *
              </label>
              <input
                required
                value={devName}
                onChange={(e) => setDevName(e.target.value)}
                placeholder="e.g. Konkan Palm Estates"
                className="mt-1 w-full rounded-lg border border-linen-300 bg-linen-50 px-3 py-2 text-xs focus:border-forest-900 focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-semibold text-ink-600">Corridor / Taluka</label>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-linen-300 bg-linen-50 px-3 py-2 text-xs focus:border-forest-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-ink-600">Total Area</label>
                <input
                  value={landArea}
                  onChange={(e) => setLandArea(e.target.value)}
                  placeholder="e.g. 12 acres"
                  className="mt-1 w-full rounded-lg border border-linen-300 bg-linen-50 px-3 py-2 text-xs focus:border-forest-900 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-ink-600">Contact Phone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXX XXXXX"
                className="mt-1 w-full rounded-lg border border-linen-300 bg-linen-50 px-3 py-2 text-xs focus:border-forest-900 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-moss-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-forest-800"
            >
              <Send className="h-3.5 w-3.5" />
              Submit to Zoho CRM
            </button>

            {submitted && (
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-moss-600">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Received! Our land desk calls within 15 mins (business hrs).
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
