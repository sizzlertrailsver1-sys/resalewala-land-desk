import React from 'react';
import { ClipboardCheck, X } from 'lucide-react';
import { ReviewVerdict, ScorecardEntry, ScreenId } from '../types';
import { SCREEN_META } from '../data/i18n';

interface Props {
  open: boolean;
  onClose: () => void;
  activeScreen: ScreenId;
  scorecard: Record<ScreenId, ScorecardEntry>;
  onUpdate: (screen: ScreenId, verdict: ReviewVerdict, note: string) => void;
}

export function ReviewDrawer({ open, onClose, activeScreen, scorecard, onUpdate }: Props) {
  if (!open) return null;

  const meta = SCREEN_META[activeScreen];
  const entry = scorecard[activeScreen] || { verdict: null, note: '' };

  const counts = Object.values(scorecard).reduce(
    (acc, cur) => {
      if (cur.verdict) acc[cur.verdict] += 1;
      return acc;
    },
    { keep: 0, edit: 0, cut: 0 }
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-linen-200 px-5 py-4">
          <div className="flex items-center gap-2 text-forest-900">
            <ClipboardCheck className="h-5 w-5" />
            <div>
              <h3 className="font-display text-base font-bold">Release 0 Review Scorecard</h3>
              <p className="text-[11px] text-ink-600">SRS Section 5.1 · Mark Keep, Edit or Cut</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-ink-600 hover:bg-linen-100"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Summary counts */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-xl bg-moss-100 py-2.5 text-moss-600">
              <p className="font-display text-lg font-bold tabular-nums">{counts.keep}</p>
              <p className="text-[11px] font-semibold">Keep</p>
            </div>
            <div className="rounded-xl bg-ochre-100 py-2.5 text-ochre-600">
              <p className="font-display text-lg font-bold tabular-nums">{counts.edit}</p>
              <p className="text-[11px] font-semibold">Edit</p>
            </div>
            <div className="rounded-xl bg-terracotta-100 py-2.5 text-terracotta-600">
              <p className="font-display text-lg font-bold tabular-nums">{counts.cut}</p>
              <p className="text-[11px] font-semibold">Cut</p>
            </div>
          </div>

          {/* Active Screen Verdict */}
          <div className="rounded-xl border border-linen-300 bg-linen-50 p-4">
            <p className="font-mono text-[11px] font-bold text-forest-800">
              Screen {meta.num} · {meta.engine}
            </p>
            <h4 className="mt-0.5 font-display text-base font-bold text-ink-900">{meta.label}</h4>
            <p className="mt-1 text-xs text-ink-600">{meta.proves}</p>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {(['keep', 'edit', 'cut'] as const).map((v) => {
                const selected = entry.verdict === v;
                const styles =
                  v === 'keep'
                    ? selected
                      ? 'bg-moss-600 text-white border-moss-600'
                      : 'bg-white text-moss-600 border-linen-300'
                    : v === 'edit'
                    ? selected
                      ? 'bg-ochre-600 text-white border-ochre-600'
                      : 'bg-white text-ochre-600 border-linen-300'
                    : selected
                    ? 'bg-terracotta-600 text-white border-terracotta-600'
                    : 'bg-white text-terracotta-600 border-linen-300';
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() => onUpdate(activeScreen, v, entry.note)}
                    className={`cursor-pointer rounded-lg border py-2 text-xs font-bold capitalize transition ${styles}`}
                  >
                    {v}
                  </button>
                );
              })}
            </div>

            <div className="mt-3">
              <label className="text-[11px] font-semibold text-ink-600">
                Reviewer Notes (V1 lock feedback)
              </label>
              <textarea
                rows={4}
                value={entry.note}
                onChange={(e) => onUpdate(activeScreen, entry.verdict, e.target.value)}
                placeholder="Write changes needed for V1 schema, copy, or API vendor..."
                className="mt-1 w-full rounded-lg border border-linen-300 bg-white p-2.5 text-xs focus:border-forest-900 focus:outline-none"
              />
            </div>
          </div>

          <p className="text-[11px] text-ink-400">
            Feedback persists locally in your browser so you can walk through all 7 screens with brokers,
            buyers, and landowners.
          </p>
        </div>

        <div className="border-t border-linen-200 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full cursor-pointer rounded-lg bg-forest-900 py-2.5 text-xs font-bold text-white hover:bg-forest-800"
          >
            Done Reviewing
          </button>
        </div>
      </div>
    </div>
  );
}
