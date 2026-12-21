import React from 'react';
import { ChevronDown, Compass, Check } from 'lucide-react';
import { Language } from '../types';
import { PORTAL_META, PORTAL_ORDER, PortalId } from '../utils/router';

export interface NavItem {
  id: string;
  label: string;
}

interface Props {
  portal: PortalId;
  onSwitchPortal: (p: PortalId) => void;
  navItems: NavItem[];
  activeNav: string;
  onSelectNav: (id: string) => void;
  lang: Language;
  setLang: (l: Language) => void;
  primaryCta?: { label: string; onClick: () => void };
}

export function PortalHeader({
  portal,
  onSwitchPortal,
  navItems,
  activeNav,
  onSelectNav,
  lang,
  setLang,
  primaryCta,
}: Props) {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const meta = PORTAL_META[portal];

  return (
    <header className="sticky top-0 z-40 border-b border-linen-300/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onSelectNav(navItems[0]?.id || 'home')}
          className="flex shrink-0 cursor-pointer items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-900 text-white shadow-xs">
            <Compass className="h-5 w-5 text-emerald-300" />
          </div>
          <div>
            <p className="font-display text-base font-bold leading-none tracking-tight text-forest-900">
              {meta.name}
            </p>
            <p className="mt-0.5 text-[10px] font-medium text-ink-400">{meta.subdomain}</p>
          </div>
        </button>

        {/* Portal-Specific Product Navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectNav(item.id)}
                className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-linen-100 text-forest-900'
                    : 'text-ink-600 hover:bg-linen-50 hover:text-ink-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Compact Language Switch */}
          <div className="hidden items-center rounded-lg border border-linen-300 bg-linen-50 p-0.5 text-[11px] font-semibold sm:flex">
            {(
              [
                ['en', 'EN'],
                ['hi', 'हिं'],
                ['mr', 'मरा'],
              ] as const
            ).map(([code, label]) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`cursor-pointer rounded-md px-2 py-1 transition ${
                  lang === code
                    ? 'bg-white text-forest-900 shadow-xs'
                    : 'text-ink-600 hover:text-ink-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Subtle Audience / App Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-linen-300 bg-white px-3 py-1.5 text-xs font-semibold text-ink-900 transition hover:bg-linen-50"
            >
              <span>{meta.audience}</span>
              <ChevronDown className="h-3.5 w-3.5 text-ink-400" />
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-linen-300 bg-white p-1.5 shadow-xl">
                  <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-400">
                    Resalewala Products
                  </p>
                  {PORTAL_ORDER.map((id) => {
                    const p = PORTAL_META[id];
                    const selected = id === portal;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          onSwitchPortal(id);
                          setMenuOpen(false);
                        }}
                        className={`flex w-full cursor-pointer items-start justify-between gap-2 rounded-xl px-3 py-2 text-left transition ${
                          selected ? 'bg-moss-100/60' : 'hover:bg-linen-50'
                        }`}
                      >
                        <div>
                          <p className="font-display text-xs font-bold text-ink-900">
                            {p.name}{' '}
                            <span className="font-sans font-normal text-ink-400">
                              · {p.audience}
                            </span>
                          </p>
                          <p className="text-[11px] text-ink-600">{p.subdomain}</p>
                        </div>
                        {selected && <Check className="mt-1 h-4 w-4 shrink-0 text-moss-600" />}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {primaryCta && (
            <button
              type="button"
              onClick={primaryCta.onClick}
              className="hidden cursor-pointer rounded-lg bg-forest-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-forest-800 sm:inline-flex"
            >
              {primaryCta.label}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Nav Strip */}
      <div className="flex items-center gap-1 overflow-x-auto border-t border-linen-200 px-4 py-1.5 md:hidden">
        {navItems.map((item) => {
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectNav(item.id)}
              className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold ${
                active ? 'bg-forest-900 text-white' : 'text-ink-600'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
