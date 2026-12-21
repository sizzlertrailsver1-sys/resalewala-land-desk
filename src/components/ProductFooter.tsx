import React from 'react';
import { Compass, MapPin, ShieldCheck } from 'lucide-react';
import { PortalId, PORTAL_META } from '../utils/router';

interface Props {
  portal: PortalId;
  onSwitchPortal: (p: PortalId) => void;
}

export function ProductFooter({ portal, onSwitchPortal }: Props) {
  const meta = PORTAL_META[portal];
  return (
    <footer className="mt-14 border-t border-linen-300 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-forest-900">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest-900 text-white">
                <Compass className="h-4.5 w-4.5 text-emerald-300" />
              </div>
              <span className="font-display text-base font-bold tracking-tight">
                {meta.name}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-ink-600">
              Only land and farmhouses — no flats. Satellite area checks, 7/12 lineage clarity,
              and direct transactions across Maharashtra & the Konkan coast.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-moss-100 px-2.5 py-1 text-[11px] font-semibold text-moss-600">
              <ShieldCheck className="h-3.5 w-3.5" />
              India-hosted · DPDP Ready
            </div>
          </div>

          <div>
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-ink-900">
              Key Corridors
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-ink-600">
              <li className="flex items-center gap-1.5">
                <MapPin className="h-3 w-3 text-moss-600" /> Alibaug & Mandwa Belt
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin className="h-3 w-3 text-moss-600" /> Dapoli & Ladghar Coast
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin className="h-3 w-3 text-moss-600" /> Karjat & Sahyadri Foothills
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin className="h-3 w-3 text-moss-600" /> Sindhudurg & Vengurla
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-ink-900">
              Resalewala Ecosystem
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-ink-600">
              <li>
                <button
                  type="button"
                  onClick={() => onSwitchPortal('buyers')}
                  className="cursor-pointer hover:text-forest-900 hover:underline"
                >
                  Buy Verified Land
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSwitchPortal('farmhouse')}
                  className="cursor-pointer hover:text-forest-900 hover:underline"
                >
                  Turnkey Farmhouse & Co-Own
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSwitchPortal('owners')}
                  className="cursor-pointer hover:text-forest-900 hover:underline"
                >
                  For Landowners & Sellers
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSwitchPortal('brokers')}
                  className="cursor-pointer hover:text-forest-900 hover:underline"
                >
                  Partner & Broker Network
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSwitchPortal('developers')}
                  className="cursor-pointer hover:text-forest-900 hover:underline"
                >
                  Curated Developer Projects
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-ink-900">
              Trust & Contact
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-ink-600">
              <li>desk@resalewala.com</li>
              <li>Mumbai · Alibaug · Pune</li>
              <li>Mon – Sat · 9:30 AM – 7:00 PM IST</li>
              <li className="pt-1">
                <button
                  type="button"
                  onClick={() => onSwitchPortal('desk')}
                  className="cursor-pointer font-semibold text-forest-900 hover:underline"
                >
                  Team Land Desk Sign-In →
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-linen-200 pt-5 text-[11px] text-ink-400">
          <span>© 2026 Resalewala. All rights reserved.</span>
          <span>
            Market rates and loan estimates are indicative only. Litigation badges reflect courts
            checked on the listed date and are not a legal guarantee.
          </span>
        </div>
      </div>
    </footer>
  );
}
