import React from 'react';
import {
  AlertTriangle,
  Building2,
  Car,
  CheckCircle2,
  MapPin,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { Language } from '../types';
import { CURATED_PROJECTS } from '../data/mockData';
import { PortalHeader } from '../components/PortalHeader';
import { ProductFooter } from '../components/ProductFooter';
import { PortalId } from '../utils/router';

interface Props {
  lang: Language;
  setLang: (l: Language) => void;
  onSwitchPortal: (p: PortalId) => void;
  onNotify: (msg: string) => void;
}

export function DevelopersPortal({ lang, setLang, onSwitchPortal, onNotify }: Props) {
  const [devName, setDevName] = React.useState('');
  const [location, setLocation] = React.useState('Alibaug / Konkan');
  const [landArea, setLandArea] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!devName.trim()) return;
    setSubmitted(true);
    onNotify(`Project submission for "${devName}" received. Our team will reach out within 24h.`);
    setDevName('');
    setLandArea('');
    setPhone('');
  };

  return (
    <div className="min-h-screen bg-linen-100">
      <PortalHeader
        portal="developers"
        onSwitchPortal={onSwitchPortal}
        navItems={[
          { id: 'curated', label: 'Curated Estates' },
          { id: 'partner', label: 'List Your Project' },
        ]}
        activeNav="curated"
        onSelectNav={(id) => {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }}
        lang={lang}
        setLang={setLang}
        primaryCta={{
          label: 'List Your Project',
          onClick: () => document.getElementById('partner')?.scrollIntoView({ behavior: 'smooth' }),
        }}
      />

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6">
        {/* Estate Hero */}
        <section className="relative overflow-hidden rounded-3xl shadow-xl">
          <img
            src="/images/hero-estate.jpg"
            alt="Gated plotted farmhouse estate in Konkan Maharashtra"
            className="h-[340px] w-full object-cover sm:h-[380px]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950/90 via-forest-950/55 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center p-6 sm:p-10 md:p-12">
            <div className="max-w-xl text-white">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-emerald-100 backdrop-blur-sm">
                Curated Plotted & Farmhouse Estates
              </span>
              <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                RERA-compliant estates, verified for serious land buyers.
              </h1>
              <p className="mt-2 text-sm text-white/85">
                Every project carries transparent NA orders, layout approvals, clear title status,
                and GPS-verified site visits with cab pickup.
              </p>
            </div>
          </div>
        </section>

        {/* 5 Curated Projects + Intake */}
        <section id="curated" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CURATED_PROJECTS.map((proj) => {
            const soldPct = Math.round(((proj.plotsTotal - proj.plotsLeft) / proj.plotsTotal) * 100);
            return (
              <div
                key={proj.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-linen-300 bg-white shadow-xs transition hover:shadow-md"
              >
                <div className={`relative h-32 ${proj.accentColor} p-4 text-white`}>
                  <div className="topo-grid absolute inset-0 opacity-20" />
                  <div className="relative flex h-full flex-col justify-between">
                    <div className="flex items-start justify-between">
                      <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold">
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

                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] font-medium">
                      <span className="text-ink-600">
                        {proj.plotsLeft} of {proj.plotsTotal} plots left
                      </span>
                      <span className="font-bold text-forest-900 tabular-nums">{soldPct}% sold</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-linen-200">
                      <div
                        style={{ width: `${soldPct}%` }}
                        className="h-full rounded-full bg-forest-900"
                      />
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5 rounded-xl bg-linen-50 p-3 text-[11px]">
                    <div className="flex justify-between gap-2">
                      <span className="text-ink-600">MahaRERA</span>
                      <span className="font-mono font-semibold text-ink-900">{proj.reraNo}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-ink-600">NA Order</span>
                      <span className="font-mono text-[10px] font-semibold text-ink-900">
                        {proj.naOrderNo}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-ink-600">Title</span>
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

                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() =>
                        onNotify(`Cab site visit booked for ${proj.name} — GPS pickup details on WhatsApp.`)
                      }
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-forest-900 py-2.5 text-xs font-semibold text-white hover:bg-forest-800"
                    >
                      <Car className="h-3.5 w-3.5" />
                      {proj.hasCabVisit ? 'Book Cab Site Visit' : 'Register Pre-Launch Interest'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Developer Intake Card */}
          <div
            id="partner"
            className="rounded-2xl border-2 border-dashed border-forest-900/30 bg-white p-5"
          >
            <div className="flex items-center gap-2 text-forest-900">
              <Building2 className="h-5 w-5" />
              <h3 className="font-display text-base font-bold">Partner With Us</h3>
            </div>
            <p className="mt-1 text-xs text-ink-600">
              Showcase your plotted estate to verified Mumbai, Pune & NRI land buyers.
            </p>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <input
                required
                value={devName}
                onChange={(e) => setDevName(e.target.value)}
                placeholder="Developer / Project Name *"
                className="w-full rounded-lg border border-linen-300 bg-linen-50 px-3 py-2 text-xs focus:border-forest-900 focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Corridor"
                  className="w-full rounded-lg border border-linen-300 bg-linen-50 px-3 py-2 text-xs focus:border-forest-900 focus:outline-none"
                />
                <input
                  value={landArea}
                  onChange={(e) => setLandArea(e.target.value)}
                  placeholder="Total Area (ac)"
                  className="w-full rounded-lg border border-linen-300 bg-linen-50 px-3 py-2 text-xs focus:border-forest-900 focus:outline-none"
                />
              </div>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Contact Phone"
                className="w-full rounded-lg border border-linen-300 bg-linen-50 px-3 py-2 text-xs focus:border-forest-900 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-moss-600 py-2.5 text-xs font-bold text-white hover:bg-forest-800"
              >
                <Send className="h-3.5 w-3.5" /> Submit Project
              </button>
              {submitted && (
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-moss-600">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Submitted — team responds within 24h.
                </p>
              )}
            </form>
          </div>
        </section>
      </main>

      <ProductFooter portal="developers" onSwitchPortal={onSwitchPortal} />
    </div>
  );
}
