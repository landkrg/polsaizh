import type { FractionId, RecyclingPoint } from '../types/eco';

export const IZHEVSK_CENTER: [number, number] = [56.8526, 53.2115];

// Strict bounding box for Izhevsk city limits so map stays strictly within Izhevsk
export const IZHEVSK_BOUNDS: [[number, number], [number, number]] = [
  [56.735, 53.015],
  [56.965, 53.445],
];

export const DISTRICT_VIEWPORTS: Array<{
  id: string;
  label: string;
  center: [number, number];
  zoom: number;
}> = [
  { id: 'Все', label: 'Весь Ижевск', center: [56.8526, 53.2115], zoom: 12 },
  { id: 'Октябрьский', label: 'Октябрьский', center: [56.8725, 53.199], zoom: 13 },
  { id: 'Индустриальный', label: 'Индустриальный', center: [56.866, 53.245], zoom: 13 },
  { id: 'Устиновский', label: 'Устиновский', center: [56.864, 53.305], zoom: 13 },
  { id: 'Первомайский', label: 'Первомайский', center: [56.834, 53.238], zoom: 13 },
  { id: 'Ленинский', label: 'Ленинский', center: [56.824, 53.162], zoom: 13 },
];

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} м`;
  }
  return `${km.toFixed(1)} км`;
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Computes Izhevsk current day-of-week (0 = Mon .. 6 = Sun) and minute-of-day (UTC+4).
 */
export function getIzhevskClock(): { dow: number; minutes: number; timeStr: string } {
  const now = new Date();
  // Izhevsk (Udmurtia) is UTC+4 year-round
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000;
  const izhDate = new Date(utcMs + 4 * 3600_000);
  const jsDay = izhDate.getDay(); // 0 = Sun, 1 = Mon ...
  const dow = jsDay === 0 ? 6 : jsDay - 1;
  const h = izhDate.getHours();
  const m = izhDate.getMinutes();
  const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  return { dow, minutes: h * 60 + m, timeStr };
}

export interface PointOpenStatus {
  state: 'open' | 'break' | 'closed' | 'allday' | 'unknown';
  label: string;
}

export function getPointOpenStatus(point: RecyclingPoint): PointOpenStatus {
  const sched = point.schedule;
  if (!sched || sched.length === 0) {
    return { state: 'unknown', label: 'Уточняйте график' };
  }

  const isAllDay =
    sched.length === 7 &&
    sched.every((s) => s.opens[0] === '00:00' && s.closes[0] === '23:59');
  if (isAllDay) {
    return { state: 'allday', label: 'Круглосуточно 24/7' };
  }

  const { dow, minutes } = getIzhevskClock();
  const today = sched.find((s) => s.dow === dow);
  if (!today || today.opens.length === 0) {
    return { state: 'closed', label: 'Сегодня выходной' };
  }

  const slots = today.opens.map((o, idx) => ({
    start: toMinutes(o),
    end: toMinutes(today.closes[idx] ?? o),
    openStr: o,
    closeStr: today.closes[idx] ?? o,
  }));

  for (const slot of slots) {
    if (minutes >= slot.start && minutes < slot.end) {
      return { state: 'open', label: `Открыто до ${slot.closeStr}` };
    }
  }

  // Check if currently in lunch break between two slots
  if (slots.length >= 2 && minutes >= slots[0].end && minutes < slots[1].start) {
    return { state: 'break', label: `Перерыв до ${slots[1].openStr}` };
  }

  const firstOpen = slots[0].start;
  if (minutes < firstOpen) {
    return { state: 'closed', label: `Откроется в ${slots[0].openStr}` };
  }

  return { state: 'closed', label: 'Закрыто сейчас' };
}

export interface RouteStop {
  point: RecyclingPoint;
  coveredFractions: FractionId[];
  distanceKm: number;
}

/**
 * Greedy set-cover optimizer: finds minimal Izhevsk points that cover all chosen fractions.
 */
export function buildOptimalRoute(
  points: RecyclingPoint[],
  wantedFractions: FractionId[],
  origin: [number, number] = IZHEVSK_CENTER
): { stops: RouteStop[]; uncovered: FractionId[] } {
  const remaining = new Set<FractionId>(wantedFractions);
  const chosenIds = new Set<string>();
  const stops: RouteStop[] = [];

  while (remaining.size > 0) {
    let bestPoint: RecyclingPoint | null = null;
    let bestCovered: FractionId[] = [];
    let bestScore = -1;

    for (const pt of points) {
      if (chosenIds.has(pt.id)) continue;
      const covered = pt.fractions.filter((f) => remaining.has(f));
      if (covered.length === 0) continue;

      const dist = haversineDistanceKm(origin[0], origin[1], pt.lat, pt.lon);
      // Prioritize covering as many remaining fractions as possible, tie-break by proximity & Ecodom convenience
      const kindBonus = pt.kind === 'ecodom' ? 0.35 : 0;
      const score = covered.length * 10 + kindBonus - dist * 0.18;
      if (score > bestScore) {
        bestScore = score;
        bestPoint = pt;
        bestCovered = covered;
      }
    }

    if (!bestPoint) break;
    chosenIds.add(bestPoint.id);
    bestCovered.forEach((f) => remaining.delete(f));
    stops.push({
      point: bestPoint,
      coveredFractions: bestCovered,
      distanceKm: haversineDistanceKm(origin[0], origin[1], bestPoint.lat, bestPoint.lon),
    });
  }

  return { stops, uncovered: Array.from(remaining) };
}

export function isInsideIzhevsk(lat: number, lon: number): boolean {
  return (
    lat >= IZHEVSK_BOUNDS[0][0] &&
    lat <= IZHEVSK_BOUNDS[1][0] &&
    lon >= IZHEVSK_BOUNDS[0][1] &&
    lon <= IZHEVSK_BOUNDS[1][1]
  );
}
