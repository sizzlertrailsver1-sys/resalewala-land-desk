import React from 'react';
import { ShieldCheck, AlertTriangle, ShieldAlert, Lock, Unlock } from 'lucide-react';
import { LitigationBadge } from '../types';

export function LitigationPill({
  badge,
  disputes,
  compact = false,
}: {
  badge: LitigationBadge;
  disputes?: number;
  compact?: boolean;
}) {
  if (badge === 'green') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-moss-100 px-2.5 py-1 text-xs font-semibold text-moss-600 ring-1 ring-inset ring-moss-600/20">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
        {compact ? 'Green · Clear' : `Green · ${disputes ?? 0} active disputes`}
      </span>
    );
  }
  if (badge === 'amber') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-ochre-100 px-2.5 py-1 text-xs font-semibold text-ochre-600 ring-1 ring-inset ring-ochre-600/25">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        {compact ? 'Amber · Review' : 'Amber · Disposed match'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-terracotta-100 px-2.5 py-1 text-xs font-semibold text-terracotta-600 ring-1 ring-inset ring-terracotta-600/25">
      <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
      {compact ? 'Red · Flagged' : 'Red · Active stay / case'}
    </span>
  );
}

export function NdaPill({ unlocked }: { unlocked: boolean }) {
  if (unlocked) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-moss-100 px-2.5 py-0.5 text-[11px] font-semibold text-moss-600">
        <Unlock className="h-3 w-3" />
        NDA Unlocked
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-forest-900 px-2.5 py-0.5 text-[11px] font-semibold text-white">
      <Lock className="h-3 w-3" />
      NDA Gated
    </span>
  );
}
