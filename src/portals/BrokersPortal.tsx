import React from 'react';
import {
  Briefcase,
  CheckCircle2,
  FileDown,
  Lock,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Language } from '../types';
import { PortalHeader } from '../components/PortalHeader';
import { ProductFooter } from '../components/ProductFooter';
import { PortalId } from '../utils/router';

interface Props {
  lang: Language;
  setLang: (l: Language) => void;
  onSwitchPortal: (p: PortalId) => void;
  onNotify: (msg: string) => void;
}

const MANDATES = [
  {
    id: 'BRK-2026-441',
    parcel: 'Chondhi Orchard · 2.0 ac',
    corridor: 'Alibaug',
    status: 'Protected · 78d left',
    leads: 11,
    ask: '₹2.18 Cr',
  },
  {
    id: 'BRK-2026-419',
    parcel: 'Awas Corner NA · 20 guntha',
    corridor: 'Alibaug',
    status: 'NDA Signed · Site Visit',
    leads: 6,
    ask: '₹1.45 Cr',
  },
  {
    id: 'BRK-2026-392',
    parcel: 'Coastal Bulk · 35 ac',
    corridor: 'Raigad',
    status: 'Protected · 52d left',
    leads: 4,
    ask: '₹38.5 Cr',
  },
];

export function BrokersPortal({ lang, setLang, onSwitchPortal, onNotify }: Props) {
  const [brokerName, setBrokerName] = React.useState('Konkan Land Advisors');
  const [reraId, setReraId] = React.useState('A52000011294');
  const [selectedMandate, setSelectedMandate] = React.useState(MANDATES[0]);

  return (
    <div className="min-h-screen bg-linen-100">
      <PortalHeader
        portal="brokers"
        onSwitchPortal={onSwitchPortal}
        navItems={[
          { id: 'mandates', label: 'Protected Mandates' },
          { id: 'teasers', label: 'Branded Teasers' },
          { id: 'register', label: 'Register Client' },
        ]}
        activeNav="mandates"
        onSelectNav={(id) => {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }}
        lang={lang}
        setLang={setLang}
        primaryCta={{
          label: 'Register Mandate',
          onClick: () =>
            onNotify('New co-broking mandate registration opened — 90-day client protection enabled.'),
        }}
      />

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6">
        {/* Partner Hero */}
        <section className="rounded-3xl bg-forest-950 p-7 text-white shadow-lg sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-emerald-200">
                <Briefcase className="h-3.5 w-3.5" /> Resalewala Channel Partners
              </span>
              <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Protect your client. Close verified land faster.
              </h1>
              <p className="mt-2 text-sm text-emerald-100/80">
                Timestamped 90-day mandate protection, zero survey-number leakage, and one-click
                watermarked teaser PDFs carrying your brokerage name and RERA number.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-white/10 px-4 py-3">
                <p className="font-display text-2xl font-bold tabular-nums">3</p>
                <p className="text-[10px] uppercase text-emerald-200">Mandates</p>
              </div>
              <div className="rounded-xl bg-white/10 px-4 py-3">
                <p className="font-display text-2xl font-bold tabular-nums">21</p>
                <p className="text-[10px] uppercase text-emerald-200">Buyer Leads</p>
              </div>
              <div className="rounded-xl bg-white/10 px-4 py-3">
                <p className="font-display text-2xl font-bold tabular-nums">90d</p>
                <p className="text-[10px] uppercase text-emerald-200">Client Lock</p>
              </div>
            </div>
          </div>
        </section>

        {/* Active Protected Mandates + Teaser Builder */}
        <section id="mandates" className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-linen-300 bg-white p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-ink-900">
                Your Protected Mandates
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-moss-100 px-2.5 py-1 text-[11px] font-semibold text-moss-600">
                <Lock className="h-3 w-3" /> Anti-Bypass Active
              </span>
            </div>

            <div className="space-y-3">
              {MANDATES.map((m) => {
                const active = m.id === selectedMandate.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMandate(m)}
                    className={`w-full cursor-pointer rounded-xl border p-4 text-left transition ${
                      active
                        ? 'border-forest-900 bg-moss-100/35 ring-1 ring-forest-900'
                        : 'border-linen-200 bg-linen-50/60 hover:border-linen-300'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-[10px] font-bold text-forest-800">
                          {m.id}
                        </span>
                        <h3 className="font-display text-sm font-bold text-ink-900">{m.parcel}</h3>
                      </div>
                      <span className="font-display text-sm font-bold text-forest-900 tabular-nums">
                        {m.ask}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-600">
                      <span className="inline-flex items-center gap-1 font-medium text-moss-600">
                        <ShieldCheck className="h-3.5 w-3.5" /> {m.status}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Users className="h-3.5 w-3.5" /> {m.leads} active buyer enquiries
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div id="teasers" className="lg:col-span-5">
            <div className="watermark-pattern rounded-2xl border border-linen-300 bg-white p-6 shadow-xs">
              <h3 className="font-display text-lg font-bold text-ink-900">
                Branded Watermarked Teaser
              </h3>
              <p className="mt-1 text-xs text-ink-600">
                Survey numbers and owner contacts are automatically removed. Your agency identity is
                watermarked on every page.
              </p>

              <div className="mt-4 space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-ink-600">Brokerage / Advisor Name</label>
                  <input
                    value={brokerName}
                    onChange={(e) => setBrokerName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-linen-300 bg-white px-3 py-2 font-semibold focus:border-forest-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-ink-600">MahaRERA Agent ID</label>
                  <input
                    value={reraId}
                    onChange={(e) => setReraId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-linen-300 bg-white px-3 py-2 font-mono font-semibold focus:border-forest-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-forest-900/20 bg-linen-50 p-4 text-xs">
                <p className="font-mono text-[10px] font-bold text-forest-800">
                  PREVIEW · {selectedMandate.id}
                </p>
                <p className="mt-1 font-display text-sm font-bold text-ink-900">
                  {selectedMandate.parcel}
                </p>
                <p className="mt-0.5 text-ink-600">
                  {selectedMandate.corridor} · Ask {selectedMandate.ask} · Clear title badge
                </p>
                <p className="mt-2 border-t border-linen-200 pt-2 text-[10px] font-semibold uppercase tracking-wider text-forest-900/70">
                  Shared exclusively by {brokerName} · RERA {reraId}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onNotify(
                    `Watermarked teaser PDF exported for ${brokerName} (${selectedMandate.id}).`
                  )
                }
                className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-forest-900 py-2.5 text-xs font-bold text-white hover:bg-forest-800"
              >
                <FileDown className="h-4 w-4" /> Download Teaser PDF
              </button>
              <p className="mt-2.5 flex items-center justify-center gap-1 text-[11px] font-medium text-moss-600">
                <CheckCircle2 className="h-3.5 w-3.5" /> Signed co-broking agreement on file
              </p>
            </div>
          </div>
        </section>

        {/* Register Buyer Lead */}
        <section id="register" className="rounded-2xl border border-linen-300 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-bold text-ink-900">
                Submit a Buyer Under Your Co-Broking Protection
              </h3>
              <p className="text-xs text-ink-600">
                Timestamped entry protects your brokerage split before any site visit or NDA.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNotify('Co-broking buyer registration link copied to clipboard.')}
              className="cursor-pointer rounded-xl bg-moss-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-forest-800"
            >
              Register Buyer Now
            </button>
          </div>
        </section>
      </main>

      <ProductFooter portal="brokers" onSwitchPortal={onSwitchPortal} />
    </div>
  );
}
