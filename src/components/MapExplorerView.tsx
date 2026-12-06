import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Clock,
  Crosshair,
  Heart,
  MapPin,
  MapPinPlus,
  Route,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { FRACTIONS, FRACTION_LIST, POINT_KIND_LABELS } from '../data/fractions';
import { IZHEVSK_POSTCARDS, MASCOT_TIPS } from '../data/mediaGallery';
import type { FractionId, PointKind, RecyclingPoint } from '../types/eco';
import {
  DISTRICT_VIEWPORTS,
  IZHEVSK_CENTER,
  buildOptimalRoute,
  formatDistance,
  getPointOpenStatus,
  haversineDistanceKm,
  isInsideIzhevsk,
} from '../utils/geoAndSchedule';
import { AddPointModal } from './AddPointModal';
import { IzhikMascotSvg } from './EcoIllustrations';
import { FractionBadge } from './FractionBadge';
import { IzhevskMapLibreMap } from './IzhevskMapLibreMap';
import { PointDetailDrawer } from './PointDetailDrawer';

interface MapExplorerViewProps {
  points: RecyclingPoint[];
  theme: 'light' | 'dark';
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  activeFractionFilter: FractionId | 'all';
  onChangeFractionFilter: (f: FractionId | 'all') => void;
  onAddPoint: (point: RecyclingPoint) => void;
  onQuickLogDropoff: (point: RecyclingPoint) => void;
  updatedAt: string;
}

export const MapExplorerView: React.FC<MapExplorerViewProps> = ({
  points,
  theme,
  favorites,
  onToggleFavorite,
  activeFractionFilter,
  onChangeFractionFilter,
  onAddPoint,
  onQuickLogDropoff,
  updatedAt,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [districtFilter, setDistrictFilter] = useState<string>('Все');
  const [kindFilter, setKindFilter] = useState<PointKind | 'all'>('all');
  const [onlyOpenNow, setOnlyOpenNow] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const [selectedPoint, setSelectedPoint] = useState<RecyclingPoint | null>(points[0] ?? null);
  const [viewportTarget, setViewportTarget] = useState<{
    center: [number, number];
    zoom: number;
    nonce: number;
  } | null>(null);

  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);

  const [panelMode, setPanelMode] = useState<'list' | 'route'>('list');
  const [basketFractions, setBasketFractions] = useState<FractionId[]>([
    'plastic',
    'batteries',
    'caps',
  ]);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [postcardIdx, setPostcardIdx] = useState(0);
  const [tipIdx, setTipIdx] = useState(0);
  const [mascotBouncing, setMascotBouncing] = useState(false);

  const currentPostcard = IZHEVSK_POSTCARDS[postcardIdx % IZHEVSK_POSTCARDS.length];

  const handleMascotClick = () => {
    setTipIdx((i) => (i + 1) % MASCOT_TIPS.length);
    setMascotBouncing(true);
    window.setTimeout(() => setMascotBouncing(false), 480);
  };

  const fractionCounts = useMemo(() => {
    const map = new Map<FractionId, number>();
    for (const pt of points) {
      for (const f of pt.fractions) {
        map.set(f, (map.get(f) ?? 0) + 1);
      }
    }
    return map;
  }, [points]);

  const filteredPoints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = points.filter((pt) => {
      if (districtFilter !== 'Все' && pt.district !== districtFilter) return false;
      if (kindFilter !== 'all' && pt.kind !== kindFilter) return false;
      if (activeFractionFilter !== 'all' && !pt.fractions.includes(activeFractionFilter)) return false;
      if (onlyFavorites && !favorites.includes(pt.id)) return false;
      if (onlyOpenNow) {
        const st = getPointOpenStatus(pt).state;
        if (st !== 'open' && st !== 'allday') return false;
      }
      if (q) {
        const hay = `${pt.title} ${pt.address} ${pt.district} ${pt.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const origin = userLocation ?? IZHEVSK_CENTER;
    return list.sort((a, b) => {
      if (userLocation) {
        return (
          haversineDistanceKm(origin[0], origin[1], a.lat, a.lon) -
          haversineDistanceKm(origin[0], origin[1], b.lat, b.lon)
        );
      }
      if (a.kind === 'ecodom' && b.kind !== 'ecodom') return -1;
      if (b.kind === 'ecodom' && a.kind !== 'ecodom') return 1;
      return a.title.localeCompare(b.title, 'ru');
    });
  }, [
    points,
    districtFilter,
    kindFilter,
    activeFractionFilter,
    onlyFavorites,
    favorites,
    onlyOpenNow,
    searchQuery,
    userLocation,
  ]);

  const routeResult = useMemo(() => {
    if (panelMode !== 'route' || basketFractions.length === 0) return null;
    return buildOptimalRoute(points, basketFractions, userLocation ?? IZHEVSK_CENTER);
  }, [panelMode, basketFractions, points, userLocation]);

  const handleSelectDistrict = (districtId: string) => {
    setDistrictFilter(districtId);
    const vp = DISTRICT_VIEWPORTS.find((d) => d.id === districtId);
    if (vp) {
      setViewportTarget({ center: vp.center, zoom: vp.zoom, nonce: Date.now() });
    }
    const matchingPostcard = IZHEVSK_POSTCARDS.findIndex(
      (pc) => pc.districtMatch === districtId
    );
    if (matchingPostcard >= 0) {
      setPostcardIdx(matchingPostcard);
    }
  };

  const handleSelectPoint = (pt: RecyclingPoint) => {
    setSelectedPoint(pt);
    setViewportTarget({ center: [pt.lat, pt.lon], zoom: 14.5, nonce: Date.now() });
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setGeoMessage('Геолокация не поддерживается браузером');
      return;
    }
    setGeoMessage('Определяем местоположение...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        if (!isInsideIzhevsk(latitude, longitude)) {
          setUserLocation(IZHEVSK_CENTER);
          setGeoMessage('Вы вне границ Ижевска — сортировка от центра города');
          setViewportTarget({ center: IZHEVSK_CENTER, zoom: 12, nonce: Date.now() });
        } else {
          setUserLocation([latitude, longitude]);
          setGeoMessage('Пункты отсортированы по близости к вам');
          setViewportTarget({ center: [latitude, longitude], zoom: 13.8, nonce: Date.now() });
        }
      },
      () => {
        setUserLocation(IZHEVSK_CENTER);
        setGeoMessage('Доступ к геолокации закрыт — сортировка от центра Ижевска');
      },
      { timeout: 8000 }
    );
  };

  const toggleBasketFraction = (f: FractionId) => {
    setBasketFractions((prev) =>
      prev.includes(f) ? prev.filter((item) => item !== f) : [...prev, f]
    );
  };

  return (
    <section className="space-y-3 sm:space-y-4">
      {/* Sleek Editorial City Header + Scenic Photo Showcase */}
      <div className="eco-surface rounded-[22px] p-3.5 sm:rounded-[26px] sm:p-5">
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-center">
          {/* Left: Clean title & convenient quick actions */}
          <div className="space-y-2.5 sm:space-y-3 xl:col-span-7">
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight text-[#111C17] dark:text-[#ECF2EE] sm:text-2xl">
                Пункты приёма в Ижевске
              </h1>
              <p className="mt-0.5 text-[11px] font-medium text-[#607067] sm:mt-1 sm:text-xs dark:text-[#8CA397]">
                Экодома Удмуртии, фандоматы, боксы «БлагоДарю», крышечки и батарейки
              </p>
            </div>

            <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto sm:flex-wrap sm:gap-2">
              <button
                type="button"
                onClick={handleLocateMe}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-black/[0.08] bg-[#F6F8F5] px-3 py-1.5 text-xs font-bold text-[#111C17] transition hover:border-emerald-700/30 hover:bg-[#ECF2EE] sm:px-3.5 sm:py-2 dark:border-white/[0.08] dark:bg-[#19231E] dark:text-[#ECF2EE]"
              >
                <Crosshair className="h-3.5 w-3.5 text-[#147A4F] dark:text-emerald-400" />
                <span>Ближайшие</span>
              </button>

              <button
                type="button"
                onClick={() => setOnlyOpenNow((v) => !v)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition sm:px-3.5 sm:py-2 ${
                  onlyOpenNow
                    ? 'bg-[#147A4F] text-white shadow-sm dark:bg-emerald-400 dark:text-[#0A0F0D]'
                    : 'border border-black/[0.08] bg-[#F6F8F5] text-[#44544C] hover:bg-[#ECF2EE] dark:border-white/[0.08] dark:bg-[#19231E] dark:text-[#CBD5CF]'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>Открыто</span>
              </button>

              <button
                type="button"
                onClick={() => setOnlyFavorites((v) => !v)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition sm:px-3.5 sm:py-2 ${
                  onlyFavorites
                    ? 'bg-rose-500 text-white shadow-sm'
                    : 'border border-black/[0.08] bg-[#F6F8F5] text-[#44544C] hover:bg-[#ECF2EE] dark:border-white/[0.08] dark:bg-[#19231E] dark:text-[#CBD5CF]'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${onlyFavorites ? 'fill-current' : ''}`} />
                <span>Избранное ({favorites.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#111C17] px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#147A4F] sm:px-3.5 sm:py-2 dark:bg-emerald-400 dark:text-[#0A0F0D] dark:hover:bg-emerald-300"
              >
                <MapPinPlus className="h-3.5 w-3.5" />
                <span>Добавить</span>
              </button>
            </div>
          </div>

          {/* Right: Atmospheric Izhevsk Photo Card + Mascot Hint (desktop / tablet) */}
          <div className="hidden grid-cols-1 gap-3 sm:grid sm:grid-cols-12 xl:col-span-5">
            <button
              type="button"
              onClick={() => setPostcardIdx((i) => (i + 1) % IZHEVSK_POSTCARDS.length)}
              title="Нажмите, чтобы сменить фото Ижевска"
              className="group relative h-28 cursor-pointer overflow-hidden rounded-2xl text-left shadow-sm sm:col-span-7"
            >
              <img
                src={currentPostcard.image}
                alt={currentPostcard.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-semibold text-white/90 backdrop-blur-md">
                <span>{currentPostcard.badge}</span>
                <ChevronRight className="h-3 w-3 opacity-80" />
              </div>
              <div className="absolute bottom-2.5 left-3 right-3">
                <p className="text-xs font-bold text-white">{currentPostcard.title}</p>
                <p className="truncate text-[11px] text-white/80">{currentPostcard.subtitle}</p>
              </div>
            </button>

            <button
              type="button"
              onClick={handleMascotClick}
              title="Нажмите на Ижика для следующего совета"
              className="group flex h-28 cursor-pointer items-center gap-2.5 rounded-2xl border border-emerald-700/12 bg-gradient-to-br from-[#EDF7F1] to-[#F7FAF8] p-3 text-left transition hover:border-emerald-700/25 dark:border-emerald-400/15 dark:from-[#12261E] dark:to-[#101C17] sm:col-span-5"
            >
              <div className={`shrink-0 ${mascotBouncing ? 'animate-mascot-bounce' : ''}`}>
                <IzhikMascotSvg size={56} mood={mascotBouncing ? 'cheer' : 'idle'} />
              </div>
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Совет дня
                </span>
                <p className="mt-1 line-clamp-3 text-[11px] font-semibold leading-snug text-[#1F3128] dark:text-[#D9EAE0]">
                  {MASCOT_TIPS[tipIdx]}
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Clean Fractions Filter Strip */}
        <div className="no-scrollbar mt-3 flex flex-nowrap items-center gap-1.5 overflow-x-auto border-t border-black/[0.06] pt-2.5 sm:mt-3.5 sm:flex-wrap sm:pt-3 dark:border-white/[0.07]">
          <button
            type="button"
            onClick={() => onChangeFractionFilter('all')}
            className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition ${
              activeFractionFilter === 'all'
                ? 'bg-[#111C17] text-white shadow-xs dark:bg-emerald-400 dark:text-[#0A0F0D]'
                : 'bg-[#F3F5F2] text-[#54655C] hover:bg-[#E7ECE8] dark:bg-[#19231E] dark:text-[#CBD5CF]'
            }`}
          >
            Все ({points.length})
          </button>

          {FRACTION_LIST.filter((f) => (fractionCounts.get(f.id) ?? 0) > 0).map((frac) => {
            const active = activeFractionFilter === frac.id;
            const cnt = fractionCounts.get(frac.id) ?? 0;
            return (
              <button
                key={frac.id}
                type="button"
                onClick={() => onChangeFractionFilter(active ? 'all' : frac.id)}
                style={
                  active
                    ? { backgroundColor: frac.color, borderColor: frac.color, color: '#fff' }
                    : undefined
                }
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                  active
                    ? 'shadow-xs'
                    : 'border-black/[0.07] bg-white text-[#33443B] hover:-translate-y-0.5 hover:border-black/[0.18] dark:border-white/[0.08] dark:bg-[#151F1B] dark:text-[#CBD5CF]'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: active ? '#ffffff' : frac.color }}
                />
                <span>{frac.shortLabel}</span>
                <span className={`text-[10px] ${active ? 'text-white/85' : 'text-[#84928A]'}`}>
                  {cnt}
                </span>
              </button>
            );
          })}
        </div>

        {geoMessage && (
          <p className="mt-2.5 text-xs font-semibold text-[#147A4F] dark:text-emerald-400">
            {geoMessage}
          </p>
        )}
      </div>

      {/* Main Split Workspace — Map first on mobile for instant orientation */}
      <div className="grid grid-cols-1 gap-3.5 sm:gap-4 lg:grid-cols-12">
        {/* Left Sidebar (second on mobile, first on desktop) */}
        <div className="order-2 flex flex-col gap-3 lg:order-1 lg:col-span-5 xl:col-span-4">
          <div className="eco-surface space-y-2.5 rounded-[22px] p-3.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#84928A]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Улица, название или тип сырья..."
                className="w-full rounded-xl border border-black/[0.08] bg-[#F7F8F5] py-2 pl-9 pr-8 text-xs font-medium text-[#111C17] outline-none transition focus:border-[#147A4F] focus:bg-white dark:border-white/[0.08] dark:bg-[#0D1511] dark:text-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#84928A]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto sm:flex-wrap">
              {DISTRICT_VIEWPORTS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => handleSelectDistrict(d.id)}
                  className={`shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    districtFilter === d.id
                      ? 'bg-[#147A4F] text-white shadow-xs dark:bg-emerald-400 dark:text-[#0A0F0D]'
                      : 'bg-[#F2F4F1] text-[#54655C] hover:bg-[#E6EAE5] dark:bg-[#19231E] dark:text-[#96ACA0]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <select
              value={kindFilter}
              onChange={(e) => setKindFilter(e.target.value as PointKind | 'all')}
              className="w-full rounded-xl border border-black/[0.08] bg-[#F7F8F5] px-2.5 py-2 text-xs font-semibold text-[#33443B] outline-none dark:border-white/[0.08] dark:bg-[#0D1511] dark:text-[#CBD5CF]"
            >
              <option value="all">Все типы пунктов</option>
              {Object.entries(POINT_KIND_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>

          {/* Mode Toggle */}
          <div className="eco-surface grid grid-cols-2 gap-1 rounded-2xl p-1">
            <button
              type="button"
              onClick={() => setPanelMode('list')}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                panelMode === 'list'
                  ? 'bg-[#147A4F] text-white shadow-xs dark:bg-emerald-400 dark:text-[#0A0F0D]'
                  : 'text-[#54655C] hover:bg-[#F5F6F2] dark:text-[#96ACA0] dark:hover:bg-[#19231E]'
              }`}
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Пункты ({filteredPoints.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setPanelMode('route')}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                panelMode === 'route'
                  ? 'bg-[#147A4F] text-white shadow-xs dark:bg-emerald-400 dark:text-[#0A0F0D]'
                  : 'text-[#54655C] hover:bg-[#F5F6F2] dark:text-[#96ACA0] dark:hover:bg-[#19231E]'
              }`}
            >
              <Route className="h-3.5 w-3.5" />
              <span>Умный маршрут</span>
            </button>
          </div>

          {panelMode === 'list' ? (
            <div className="flex max-h-[420px] flex-col gap-2 overflow-y-auto pr-1 lg:max-h-[540px]">
              {filteredPoints.length === 0 ? (
                <div className="eco-surface rounded-[22px] p-8 text-center">
                  <div className="mx-auto mb-2 w-fit">
                    <IzhikMascotSvg size={64} mood="thinking" />
                  </div>
                  <p className="text-sm font-bold text-[#111C17] dark:text-[#ECF2EE]">
                    Пункты не найдены
                  </p>
                  <p className="mt-1 text-xs text-[#607067] dark:text-[#8CA397]">
                    Попробуйте сбросить часть фильтров или выбрать «Все».
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setDistrictFilter('Все');
                      setKindFilter('all');
                      onChangeFractionFilter('all');
                      setOnlyOpenNow(false);
                      setOnlyFavorites(false);
                    }}
                    className="mt-3 cursor-pointer rounded-xl bg-[#147A4F] px-4 py-2 text-xs font-bold text-white dark:bg-emerald-400 dark:text-[#0A0F0D]"
                  >
                    Сбросить фильтры
                  </button>
                </div>
              ) : (
                filteredPoints.map((pt) => {
                  const isSelected = selectedPoint?.id === pt.id;
                  const st = getPointOpenStatus(pt);
                  const kindMeta = POINT_KIND_LABELS[pt.kind];
                  const dist = userLocation
                    ? haversineDistanceKm(userLocation[0], userLocation[1], pt.lat, pt.lon)
                    : null;
                  const isOpenNow = st.state === 'open' || st.state === 'allday';

                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => handleSelectPoint(pt)}
                      className={`w-full cursor-pointer rounded-2xl border p-3.5 text-left transition-all duration-200 ${
                        isSelected
                          ? 'border-[#147A4F] bg-[#EDF7F1] shadow-sm dark:border-emerald-400 dark:bg-[#162921]'
                          : 'border-black/[0.07] bg-white hover:-translate-y-0.5 hover:border-emerald-700/25 hover:shadow-sm dark:border-white/[0.07] dark:bg-[#121A16] dark:hover:border-emerald-400/25'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#607067] dark:text-[#8CA397]">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: kindMeta.color }}
                          />
                          <span>
                            {kindMeta.badge} · {pt.district}
                          </span>
                        </span>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            isOpenNow
                              ? 'bg-emerald-500/12 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300'
                              : st.state === 'break'
                                ? 'bg-amber-500/15 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300'
                                : 'bg-black/[0.05] text-[#607067] dark:bg-white/[0.07] dark:text-[#8CA397]'
                          }`}
                        >
                          {isOpenNow && (
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                          )}
                          {st.label}
                        </span>
                      </div>

                      <h4 className="mt-1.5 text-sm font-extrabold text-[#111C17] dark:text-[#ECF2EE]">
                        {pt.title}
                      </h4>
                      <p className="mt-0.5 text-xs text-[#607067] dark:text-[#96ACA0]">
                        {pt.address}
                        {dist !== null && ` · ${formatDistance(dist)}`}
                      </p>

                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {pt.fractions.slice(0, 4).map((f) => (
                          <span
                            key={f}
                            className="rounded-md bg-[#F3F5F2] px-1.5 py-0.5 text-[10px] font-semibold text-[#33443B] dark:bg-[#1C2722] dark:text-[#B4C4BC]"
                          >
                            {FRACTIONS[f].shortLabel}
                          </span>
                        ))}
                        {pt.fractions.length > 4 && (
                          <span className="rounded-md bg-emerald-500/12 px-1.5 py-0.5 text-[10px] font-bold text-[#147A4F] dark:bg-emerald-400/15 dark:text-emerald-300">
                            +{pt.fractions.length - 4}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          ) : (
            <div className="eco-surface space-y-3 rounded-[22px] p-4">
              <div>
                <h4 className="flex items-center gap-1.5 text-sm font-extrabold text-[#111C17] dark:text-[#ECF2EE]">
                  <Sparkles className="h-4 w-4 text-[#147A4F] dark:text-emerald-400" />
                  <span>Что нужно сдать сегодня?</span>
                </h4>
                <p className="mt-1 text-xs text-[#607067] dark:text-[#8CA397]">
                  Отметьте фракции — алгоритм подберёт минимум остановок в Ижевске.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {FRACTION_LIST.filter((f) => (fractionCounts.get(f.id) ?? 0) > 0).map((f) => (
                  <FractionBadge
                    key={f.id}
                    fractionId={f.id}
                    compact
                    active={basketFractions.includes(f.id)}
                    onClick={() => toggleBasketFraction(f.id)}
                  />
                ))}
              </div>

              {routeResult && routeResult.stops.length > 0 ? (
                <div className="space-y-2 border-t border-black/[0.06] pt-3 dark:border-white/[0.07]">
                  <p className="text-xs font-bold text-[#147A4F] dark:text-emerald-400">
                    Маршрут за {routeResult.stops.length}{' '}
                    {routeResult.stops.length === 1 ? 'остановку' : 'остановки'}:
                  </p>
                  {routeResult.stops.map((stop, idx) => (
                    <button
                      key={stop.point.id}
                      type="button"
                      onClick={() => handleSelectPoint(stop.point)}
                      className="flex w-full cursor-pointer items-start gap-2.5 rounded-2xl border border-black/[0.07] bg-[#F7F8F5] p-3 text-left transition hover:border-emerald-700/30 dark:border-white/[0.08] dark:bg-[#0D1511]"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#147A4F] text-xs font-extrabold text-white dark:bg-emerald-400 dark:text-[#0A0F0D]">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-extrabold text-[#111C17] dark:text-[#ECF2EE]">
                          {stop.point.title}
                        </p>
                        <p className="text-[11px] text-[#607067] dark:text-[#8CA397]">
                          {stop.point.address} · {formatDistance(stop.distanceKm)}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {stop.coveredFractions.map((cf) => (
                            <span
                              key={cf}
                              style={{ backgroundColor: FRACTIONS[cf].color }}
                              className="rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white"
                            >
                              {FRACTIONS[cf].shortLabel}
                            </span>
                          ))}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#84928A]">Выберите хотя бы одну фракцию выше.</p>
              )}
            </div>
          )}
        </div>

        {/* Right Map Stage & Detail (first on mobile) */}
        <div className="order-1 flex flex-col gap-3.5 sm:gap-4 lg:order-2 lg:col-span-7 xl:col-span-8">
          <div className="h-[350px] sm:h-[480px] lg:h-[580px]">
            <IzhevskMapLibreMap
              points={
                panelMode === 'route' && routeResult
                  ? routeResult.stops.map((s) => s.point)
                  : filteredPoints
              }
              selectedPointId={selectedPoint?.id ?? null}
              onSelectPoint={setSelectedPoint}
              theme={theme}
              viewportTarget={viewportTarget}
              userLocation={userLocation}
              routeStops={panelMode === 'route' && routeResult ? routeResult.stops : null}
            />
          </div>

          <PointDetailDrawer
            point={selectedPoint}
            onClose={() => setSelectedPoint(null)}
            isFavorite={selectedPoint ? favorites.includes(selectedPoint.id) : false}
            onToggleFavorite={onToggleFavorite}
            userLocation={userLocation}
            onFilterByFraction={(f) => {
              onChangeFractionFilter(f);
              setPanelMode('list');
            }}
            onQuickLogDropoff={onQuickLogDropoff}
          />
        </div>
      </div>

      <p className="text-right text-[11px] text-[#84928A]">
        Источники по г. Ижевск: kudasdat.ru (Recyclemap), «Экодома Удмуртии», OpenStreetMap · Обновлено: {updatedAt}
      </p>

      <AddPointModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAddPoint={(pt) => {
          onAddPoint(pt);
          setSelectedPoint(pt);
          setViewportTarget({ center: [pt.lat, pt.lon], zoom: 14.5, nonce: Date.now() });
        }}
      />
    </section>
  );
};
