import React from 'react';
import {
  BatteryCharging,
  CircleDot,
  Cpu,
  FileText,
  Flame,
  Milk,
  Package,
  Recycle,
  Shirt,
  Sparkles,
  Tag,
  Wine,
  Wrench,
} from 'lucide-react';
import { FRACTIONS } from '../data/fractions';
import type { FractionId } from '../types/eco';

export function FractionIcon({
  fractionId,
  className = 'h-3.5 w-3.5',
}: {
  fractionId: FractionId;
  className?: string;
}) {
  switch (fractionId) {
    case 'paper':
      return <FileText className={className} />;
    case 'plastic':
      return <Milk className={className} />;
    case 'glass':
      return <Wine className={className} />;
    case 'metal':
      return <Wrench className={className} />;
    case 'tetrapak':
      return <Package className={className} />;
    case 'clothes':
      return <Shirt className={className} />;
    case 'caps':
      return <CircleDot className={className} />;
    case 'electronics':
      return <Cpu className={className} />;
    case 'batteries':
      return <BatteryCharging className={className} />;
    case 'tires':
      return <CircleDot className={className} />;
    case 'hazardous':
      return <Flame className={className} />;
    case 'toothbrushes':
      return <Sparkles className={className} />;
    case 'cosmetics':
      return <Tag className={className} />;
    default:
      return <Recycle className={className} />;
  }
}

export const FractionBadge: React.FC<{
  fractionId: FractionId;
  compact?: boolean;
  active?: boolean;
  onClick?: () => void;
}> = ({ fractionId, compact = false, active = false, onClick }) => {
  const meta = FRACTIONS[fractionId];
  const baseClass =
    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-all duration-200';

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        style={
          active
            ? { backgroundColor: meta.color, borderColor: meta.color, color: '#ffffff' }
            : { borderColor: `${meta.color}35`, color: meta.color }
        }
        className={`${baseClass} cursor-pointer ${
          active
            ? 'shadow-sm'
            : 'bg-white/80 hover:-translate-y-0.5 hover:bg-white dark:bg-[#17231D] dark:hover:bg-[#1E2E26]'
        }`}
      >
        <FractionIcon fractionId={fractionId} className="h-3.5 w-3.5 shrink-0" />
        <span>{compact ? meta.shortLabel : meta.label}</span>
      </button>
    );
  }

  return (
    <span
      style={{
        backgroundColor: `${meta.color}14`,
        borderColor: `${meta.color}30`,
        color: meta.color,
      }}
      className={baseClass}
    >
      <FractionIcon fractionId={fractionId} className="h-3 w-3 shrink-0" />
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
};
