export type FractionId =
  | 'paper'
  | 'plastic'
  | 'glass'
  | 'metal'
  | 'tetrapak'
  | 'clothes'
  | 'caps'
  | 'electronics'
  | 'batteries'
  | 'tires'
  | 'hazardous'
  | 'toothbrushes'
  | 'cosmetics'
  | 'other';

export type PointKind =
  | 'ecodom'
  | 'fandomat'
  | 'container'
  | 'charity'
  | 'industrial';

export type IzhevskDistrict =
  | 'Октябрьский'
  | 'Индустриальный'
  | 'Устиновский'
  | 'Первомайский'
  | 'Ленинский'
  | 'Ижевск';

export interface ScheduleSlot {
  dow: number;
  opens: string[];
  closes: string[];
}

export interface RecyclingPoint {
  id: string;
  title: string;
  kind: PointKind;
  address: string;
  district: IzhevskDistrict | string;
  lat: number;
  lon: number;
  fractions: FractionId[];
  description: string;
  scheduleText: string;
  schedule: ScheduleSlot[];
  reward: string;
  restricted: boolean;
  source: string;
  sourceUrl: string | null;
  phone: string | null;
  likes: number;
  isUserAdded?: boolean;
}

export interface IzhevskPointsPayload {
  city: string;
  region: string;
  updatedAt: string;
  totalCount: number;
  points: RecyclingPoint[];
}

export interface FractionMeta {
  id: FractionId;
  label: string;
  shortLabel: string;
  color: string;
  prepTip: string;
  ecodomPricePerKg?: number;
  co2SavedPerKg: number;
  waterSavedPerKg: number;
}

export type WasteVerdict = 'recycle' | 'special' | 'charity' | 'trash';

export interface WasteItem {
  id: string;
  name: string;
  aliases: string[];
  category: string;
  marking: string;
  verdict: WasteVerdict;
  fractionId?: FractionId;
  prepSteps: string[];
  izhevskNote: string;
  ecoAlternative?: string;
}

export interface ResinCodeInfo {
  code: string;
  symbol: string;
  name: string;
  material: string;
  acceptedInIzhevsk: 'yes' | 'partial' | 'no';
  examples: string[];
  notes: string;
  fractionId?: FractionId;
}

export interface LessonSection {
  heading: string;
  body: string;
  bullets?: string[];
  tip?: string;
}

export interface LessonModule {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  durationMin: number;
  category: 'sorting' | 'lifestyle' | 'city' | 'home';
  sections: LessonSection[];
  actionChecklist: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface EcoHabit {
  id: string;
  title: string;
  description: string;
  category: string;
}

export interface EcoLogEntry {
  id: string;
  date: string;
  fractionId: FractionId;
  weightKg: number;
  pointTitle: string;
}
