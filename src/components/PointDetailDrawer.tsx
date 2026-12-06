import React from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Heart,
  MapPin,
  Navigation,
  Phone,
  PlusCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { POINT_KIND_LABELS } from '../data/fractions';
import type { FractionId, PointKind, RecyclingPoint } from '../types/eco';
import { formatDistance, getPointOpenStatus, haversineDistanceKm } from '../utils/geoAndSchedule';
import { FractionBadge } from './FractionBadge';

interface PointDetailDrawerProps {
  point: RecyclingPoint | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  userLocation: [number, number] | null;
  onFilterByFraction: (fractionId: FractionId) => void;
  onQuickLogDropoff: (point: RecyclingPoint) => void;
}

const KIND_COVER_PHOTO: Record<PointKind, { img: string; caption: string }> = {
    ecodom: { img: `${import.meta.env.BASE_URL}images/izhevsk-monument.jpg`, caption: 'Экодом Удмуртии' },
  fandomat: { img: `${import.meta.env.BASE_URL}images/plastic-bales.jpg`, caption: 'Приём целой тары' },
  container: { img: `${import.meta.env.BASE_URL}images/bottle-caps.jpg`, caption: 'Городской спецбокс' },
  charity: { img: `${import.meta.env.BASE_URL}images/folded-clothes.jpg`, caption: 'Вещи в добрые руки' },
  industrial: { img: `${import.meta.env.BASE_URL}images/cardboard-stack.jpg`, caption: 'Пункт приёма сырья' },

};

export const PointDetailDrawer: React.FC<PointDetailDrawerProps> = ({
  point,
  onClose,
  isFavorite,
  onToggleFavorite,
  userLocation,
  onFilterByFraction,
  onQuickLogDropoff,
}) => {
  if (!point) return null;

  const status = getPointOpenStatus(point);
  const kindMeta = POINT_KIND_LABELS[point.kind];
  const cover = KIND_COVER_PHOTO[point.kind];
  const distKm = userLocation
    ? haversineDistanceKm(userLocation[0], userLocation[1], point.lat, point.lon)
    : null;

  const statusStyle =
    status.state === 'open' || status.state === 'allday'
      ? 'bg-emerald-500/12 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300'
      : status.state === 'break'
        ? 'bg-amber-500/15 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300'
        : 'bg-black/[0.05] text-[#54655C] dark:bg-white/[0.08] dark:text-[#96ACA0]';

  const yandexUrl = `https://yandex.ru/maps/?rtext=~${point.lat},${point.lon}&rtt=auto`;
  const gisUrl = `https://2gis.ru/izhevsk/geo/${point.lon},${point.lat}`;

  return (
    <div className="eco-surface animate-tab-enter flex flex-col gap-3.5 rounded-[22px] p-4 sm:gap-4 sm:rounded-[24px] sm:p-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-2.5 sm:gap-3">
        <div className="flex min-w-0 items-start gap-3 sm:gap-3.5">
          <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-2xl shadow-sm sm:h-16 sm:w-22">
            <img
              src={cover.img}
              alt={cover.caption}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </div>
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                style={{ backgroundColor: kindMeta.color }}
              >
                {kindMeta.badge}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusStyle}`}
              >
                <Clock className="h-3 w-3" />
                {status.label}
              </span>
              <span className="rounded-full bg-black/[0.045] px-2.5 py-0.5 text-[11px] font-semibold text-[#54655C] dark:bg-white/[0.06] dark:text-[#96ACA0]">
                {point.district} р-н
              </span>
            </div>
            <h3 className="font-display text-base font-bold leading-snug text-[#111C17] dark:text-[#ECF2EE] sm:text-lg">
              {point.title}
            </h3>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleFavorite(point.id)}
            title={isFavorite ? 'Убрать из избранного' : 'Сохранить пункт'}
            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border transition ${
              isFavorite
                ? 'border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-400'
                : 'border-black/[0.08] bg-[#F7F8F5] text-[#607067] hover:text-rose-500 dark:border-white/[0.08] dark:bg-[#19231E] dark:text-[#96ACA0]'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть карточку пункта"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-black/[0.08] bg-[#F7F8F5] text-[#607067] hover:bg-[#ECEFEA] dark:border-white/[0.08] dark:bg-[#19231E] dark:text-[#96ACA0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Info Block */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl bg-[#F6F8F5] p-4 text-sm dark:bg-[#0D1511] md:grid-cols-2">
        <div className="flex items-start gap-2.5 text-[#111C17] dark:text-[#ECF2EE]">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#147A4F] dark:text-emerald-400" />
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6E7F76] dark:text-[#849B8F]">
              Адрес
            </p>
            <p className="mt-0.5 text-sm font-semibold">{point.address}</p>
            {distKm !== null && (
              <p className="mt-0.5 text-xs font-bold text-[#147A4F] dark:text-emerald-400">
                ~{formatDistance(distKm)} от вас
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex items-start gap-2 text-[#44544C] dark:text-[#B4C4BC]">
            <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{point.scheduleText}</span>
          </div>
          <div className="flex items-start gap-2 font-semibold text-amber-700 dark:text-amber-300">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{point.reward}</span>
          </div>
          {point.phone && (
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#147A4F] dark:text-emerald-400" />
              <a
                href={`tel:${point.phone.replace(/[^+\d]/g, '')}`}
                className="font-bold text-[#147A4F] hover:underline dark:text-emerald-400"
              >
                {point.phone}
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Fractions */}
      <div>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#6E7F76] dark:text-[#849B8F]">
          Принимаемые фракции ({point.fractions.length})
        </p>
        <div className="flex flex-wrap gap-1.5">
          {point.fractions.map((f) => (
            <FractionBadge
              key={f}
              fractionId={f}
              compact
              onClick={() => onFilterByFraction(f)}
            />
          ))}
        </div>
      </div>

      {/* Description */}
      {point.description && (
        <div className="rounded-2xl bg-[#F6F8F5] p-3.5 dark:bg-[#0D1511]">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[#6E7F76] dark:text-[#849B8F]">
            Условия приёма
          </p>
          <p className="max-h-36 overflow-y-auto whitespace-pre-line text-xs leading-relaxed text-[#33443B] dark:text-[#CBD5CF]">
            {point.description}
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={gisUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#147A4F] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0F6340] dark:bg-emerald-400 dark:text-[#0A0F0D] dark:hover:bg-emerald-300"
        >
          <Navigation className="h-3.5 w-3.5" />
          <span>Открыть в 2ГИС</span>
        </a>
        <a
          href={yandexUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-black/[0.08] bg-[#F7F8F5] px-4 py-2.5 text-xs font-bold text-[#111C17] transition hover:bg-[#ECEFEA] dark:border-white/[0.08] dark:bg-[#19231E] dark:text-[#ECF2EE]"
        >
          <span>Яндекс.Карты</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <button
          type="button"
          onClick={() => onQuickLogDropoff(point)}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-500/12 px-4 py-2.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-500/20 dark:bg-emerald-400/15 dark:text-emerald-300"
        >
          <PlusCircle className="h-3.5 w-3.5" />
          <span>Записать в дневник</span>
        </button>
      </div>

      {/* Source Footer */}
      <div className="flex items-center justify-between border-t border-black/[0.06] pt-2.5 text-[11px] text-[#6E7F76] dark:border-white/[0.07] dark:text-[#849B8F]">
        <span className="inline-flex items-center gap-1">
          <CheckCircle2 className="h-3 w-3 text-[#147A4F] dark:text-emerald-400" />
          Источник: {point.source}
        </span>
        {point.sourceUrl && (
          <a
            href={point.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold hover:text-[#147A4F] dark:hover:text-emerald-400"
          >
            <span>Первоисточник</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </div>
  );
};
