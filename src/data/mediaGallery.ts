import type { FractionId } from '../types/eco';

const assetUrl = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

export interface CityPostcard {
  id: string;
  districtMatch?: string;
  title: string;
  subtitle: string;
  image: string;
  badge: string;
}

export const IZHEVSK_POSTCARDS: CityPostcard[] = [
  {
    id: 'pond',
    districtMatch: 'Все',
    title: 'Ижевский пруд',
    subtitle: 'Набережная, чайки и чистый берег для прогулок',
    image: assetUrl('images/izhevsk-pond.jpg'),
    badge: 'Весь город',
  },
  {
    id: 'monument',
    districtMatch: 'Октябрьский',
    title: 'Монумент и набережная Дудина',
    subtitle: 'Смотровая площадка с видом на весь пруд',
    image: assetUrl('images/izhevsk-monument.jpg'),
    badge: 'Октябрьский р-н',
  },
  {
    id: 'park',
    districtMatch: 'Индустриальный',
    title: 'Парк имени Кирова',
    subtitle: 'Хвойные аллеи в самом сердце Ижевска',
    image: assetUrl('images/izhevsk-park.jpg'),
    badge: 'Индустриальный р-н',
  },
  {
    id: 'arsenal',
    districtMatch: 'Первомайский',
    title: 'Исторический Арсенал',
    subtitle: 'Центр города, фандоматы и пункты приёма',
    image: assetUrl('images/izhevsk-arsenal.jpg'),
    badge: 'Первомайский р-н',
  },
  {
    id: 'embankment',
    districtMatch: 'Ленинский',
    title: 'Южная набережная пруда',
    subtitle: 'Пункты приёма в каждом районе города',
    image: assetUrl('images/izhevsk-embankment.jpg'),
    badge: 'Ленинский р-н',
  },
  {
    id: 'kama',
    districtMatch: 'Устиновский',
    title: 'Река Кама и леса Удмуртии',
    subtitle: 'Переработка бережёт воду и природу края',
    image: assetUrl('images/kama-sunset.jpg'),
    badge: 'Устиновский р-н',
  },
];

export interface MaterialVisualCard {
  id: string;
  fractionId: FractionId;
  title: string;
  caption: string;
  image: string;
  searchWord: string;
}

export const MATERIAL_PHOTO_CARDS: MaterialVisualCard[] = [
  {
    id: 'mat-plastic',
    fractionId: 'plastic',
    title: 'ПЭТ-бутылки',
    caption: 'Смятые и сухие',
    image: assetUrl('images/plastic-bales.jpg'),
    searchWord: 'бутылка',
  },
  {
    id: 'mat-paper',
    fractionId: 'paper',
    title: 'Картон и бумага',
    caption: 'Без жира и скотча',
    image: assetUrl('images/cardboard-stack.jpg'),
    searchWord: 'коробка',
  },
  {
    id: 'mat-caps',
    fractionId: 'caps',
    title: 'Крышечки',
    caption: 'Маркировки 2, 4, 5',
    image: assetUrl('images/bottle-caps.jpg'),
    searchWord: 'крышеч',
  },
  {
    id: 'mat-glass',
    fractionId: 'glass',
    title: 'Стеклотара',
    caption: 'Банки и бутылки',
    image: assetUrl('images/glass-bottles.jpg'),
    searchWord: 'стекл',
  },
  {
    id: 'mat-batteries',
    fractionId: 'batteries',
    title: 'Батарейки',
    caption: 'В спецбоксы и Экодом',
    image: assetUrl('images/batteries-box.jpg'),
    searchWord: 'батарейк',
  },
  {
    id: 'mat-clothes',
    fractionId: 'clothes',
    title: 'Текстиль',
    caption: 'Чистые вещи в оборот',
    image: assetUrl('images/folded-clothes.jpg'),
    searchWord: 'одежда',
  },
];

export const LESSON_COVERS: Record<string, { image: string; stamp: string }> = {
  '5r-principles': {
    image: assetUrl('images/izhevsk-park.jpg'),
    stamp: 'Парк Кирова · 5R',
  },
  'home-sorting-15min': {
    image: assetUrl('images/plastic-bales.jpg'),
    stamp: 'Два потока дома',
  },
  'energy-water-home': {
    image: assetUrl('images/izhevsk-pond.jpg'),
    stamp: 'Чистый пруд',
  },
  'izhevsk-sharing': {
    image: assetUrl('images/folded-clothes.jpg'),
    stamp: 'БлагоДарю · БУлавка',
  },
  'transport-nature': {
    image: assetUrl('images/pine-forest.jpg'),
    stamp: 'Леса Удмуртии',
  },
};

export const MASCOT_TIPS: string[] = [
  'В Экодом бутылки сминай, а в фандомат неси целыми.',
  'Кассовый чек — термобумага с BPA, не для макулатуры.',
  'Алюминиевая банка даёт ~20 ₽/кг в Экодомах.',
  'Крышечки 2 и 5 принимают в контейнерах-сердцах города.',
  'От пиццы чистую крышку — в картон, жирное дно — в бак.',
  'Батарейки удобно копить в баночке у входной двери.',
];
