import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  CheckCircle2,
  Gamepad2,
  Heart,
  MapPin,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { FRACTIONS } from '../data/fractions';
import { MATERIAL_PHOTO_CARDS } from '../data/mediaGallery';
import { RESIN_CODES, WASTE_ITEMS } from '../data/wasteItems';
import type { FractionId } from '../types/eco';
import { FractionIllustration, IzhikMascotSvg } from './EcoIllustrations';
import { ResinTriangleSvg } from './ResinTriangleSvg';
import { SortingGameModal } from './SortingGameModal';

interface WasteIdentifierViewProps {
  onShowFractionOnMap: (fractionId: FractionId) => void;
  onCelebrate: () => void;
}

type SimpleGroup = 'all' | 'plastic' | 'paper' | 'glass_metal' | 'special_clothes' | 'trash';

const SIMPLE_GROUPS: Array<{ id: SimpleGroup; label: string }> = [
  { id: 'all', label: 'Всё подряд' },
  { id: 'plastic', label: 'Пластик и крышки' },
  { id: 'paper', label: 'Бумага и Тетра Пак' },
  { id: 'glass_metal', label: 'Стекло и металл' },
  { id: 'special_clothes', label: 'Батарейки, техника, одежда' },
  { id: 'trash', label: 'Нельзя сдавать' },
];

const QUICK_WORDS = [
  'бутылка',
  'чек',
  'тетрапак',
  'стаканчик',
  'батарейка',
  'коробка от пиццы',
  'одежда',
  'фольга',
];

const VERDICT_BADGE = {
  recycle: {
    label: 'Можно сдать',
    cls: 'bg-emerald-500/12 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300',
    icon: CheckCircle2,
  },
  special: {
    label: 'В спецбокс / Экодом',
    cls: 'bg-amber-500/15 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300',
    icon: AlertTriangle,
  },
  charity: {
    label: 'На благотворительность',
    cls: 'bg-pink-500/12 text-pink-800 dark:bg-pink-400/15 dark:text-pink-300',
    icon: Heart,
  },
  trash: {
    label: 'В обычный мусор',
    cls: 'bg-rose-500/12 text-rose-800 dark:bg-rose-400/15 dark:text-rose-300',
    icon: Ban,
  },
};

export const WasteIdentifierView: React.FC<WasteIdentifierViewProps> = ({
  onShowFractionOnMap,
  onCelebrate,
}) => {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<SimpleGroup>('all');
  const [selectedResinCode, setSelectedResinCode] = useState<string>('1');
  const [gameOpen, setGameOpen] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get('game') === '1';
    } catch {
      return false;
    }
  });

  const selectedResin = useMemo(
    () => RESIN_CODES.find((rc) => rc.code === selectedResinCode) ?? RESIN_CODES[0],
    [selectedResinCode]
  );

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WASTE_ITEMS.filter((item) => {
      if (group === 'trash' && item.verdict !== 'trash') return false;
      if (group === 'plastic' && item.fractionId !== 'plastic' && item.fractionId !== 'caps') {
        return false;
      }
      if (group === 'paper' && item.fractionId !== 'paper' && item.fractionId !== 'tetrapak') {
        return false;
      }
      if (group === 'glass_metal' && item.fractionId !== 'glass' && item.fractionId !== 'metal') {
        return false;
      }
      if (
        group === 'special_clothes' &&
        ![
          'batteries',
          'hazardous',
          'electronics',
          'clothes',
          'tires',
          'toothbrushes',
          'cosmetics',
          'other',
        ].includes(item.fractionId ?? '')
      ) {
        return false;
      }

      if (!q) return true;
      const hay = `${item.name} ${item.aliases.join(' ')} ${item.marking}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query, group]);

  return (
    <section className="space-y-4 sm:space-y-6">
      {/* Header + Search + Mini-game CTA */}
      <div className="eco-surface rounded-[22px] p-4 sm:rounded-[28px] sm:p-8">
        <div className="flex flex-col gap-3.5 sm:gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-1.5 sm:space-y-2">
            <h1 className="font-display text-xl font-bold tracking-tight text-[#111C17] dark:text-[#ECF2EE] sm:text-3xl">
              Что куда выбросить в Ижевске
            </h1>
            <p className="text-xs text-[#607067] sm:text-sm dark:text-[#8CA397]">
              Напишите название предмета или выберите материал по фото — сразу покажем подготовку и адреса.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setGameOpen(true)}
            className="group inline-flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl bg-[#147A4F] px-4 py-2.5 text-left text-white shadow-md shadow-emerald-900/15 transition hover:-translate-y-0.5 hover:bg-[#0F6340] sm:w-auto sm:justify-start sm:self-start sm:py-3 dark:bg-emerald-400 dark:text-[#0A0F0D]"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white/15 p-2 transition-transform group-hover:scale-105">
                <Gamepad2 className="h-5 w-5" />
              </div>
              <div>
                <span className="block text-xs font-extrabold">Эко-сортировщик · Игра</span>
                <span className="block text-[11px] opacity-85">Раскладывай предметы по бакам</span>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 sm:hidden" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5 sm:mt-5 sm:space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#84928A] sm:left-4" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Например: чек, бутылка, тетрапак, батарейка..."
              className="w-full rounded-2xl border border-black/[0.09] bg-[#F7F8F5] py-3 pl-10 pr-10 text-sm font-medium text-[#111C17] outline-none transition focus:border-[#147A4F] focus:bg-white focus:ring-4 focus:ring-emerald-500/10 sm:py-3.5 sm:pl-11 dark:border-white/[0.09] dark:bg-[#0D1511] dark:text-white"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#84928A]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Quick popular queries */}
          <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto sm:flex-wrap">
            <span className="shrink-0 text-xs font-semibold text-[#84928A]">Часто:</span>
            {QUICK_WORDS.map((word) => (
              <button
                key={word}
                type="button"
                onClick={() => {
                  setQuery(word);
                  setGroup('all');
                }}
                className="shrink-0 cursor-pointer rounded-full border border-black/[0.07] bg-[#F7F8F5] px-2.5 py-1 text-xs font-semibold text-[#44544C] transition hover:border-emerald-700/30 hover:text-[#147A4F] dark:border-white/[0.08] dark:bg-[#19231E] dark:text-[#B4C4BC]"
              >
                {word}
              </button>
            ))}
          </div>

          {/* Category Tabs */}
          <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto border-t border-black/[0.06] pt-2.5 sm:flex-wrap sm:pt-3 dark:border-white/[0.07]">
            {SIMPLE_GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGroup(g.id)}
                className={`shrink-0 cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold transition sm:px-3.5 sm:py-2 ${
                  group === g.id
                    ? 'bg-[#111C17] text-white shadow-xs dark:bg-emerald-400 dark:text-[#0A0F0D]'
                    : 'bg-[#F3F5F2] text-[#54655C] hover:bg-[#E7ECE8] dark:bg-[#19231E] dark:text-[#CBD5CF]'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Magazine Photo Strip of Real Materials */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#607067] sm:text-xs dark:text-[#8CA397]">
            Атлас материалов — нажмите для фильтра
          </h2>
        </div>

        <div className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0 lg:grid-cols-6">
          {MATERIAL_PHOTO_CARDS.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                setQuery(card.searchWord);
                setGroup('all');
              }}
              className="group relative h-24 w-[144px] shrink-0 snap-start cursor-pointer overflow-hidden rounded-2xl text-left shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md sm:h-28 sm:w-auto"
            >
              <img
                src={card.image}
                alt={card.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/25 to-transparent" />
              <div className="absolute bottom-2.5 left-3 right-3">
                <p className="text-xs font-bold text-white">{card.title}</p>
                <p className="truncate text-[10px] text-white/80">{card.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Result Cards */}
      {items.length === 0 ? (
        <div className="eco-surface rounded-[26px] p-10 text-center">
          <div className="mx-auto mb-3 w-fit">
            <IzhikMascotSvg size={76} mood="thinking" />
          </div>
          <p className="text-sm font-bold text-[#111C17] dark:text-[#ECF2EE]">
            По запросу «{query}» ничего не нашлось
          </p>
          <p className="mt-1 text-xs text-[#607067] dark:text-[#8CA397]">
            Попробуйте короткое слово (например: «пакет», «банка», «лампа») или выберите цифру 1–7 ниже.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const meta = VERDICT_BADGE[item.verdict];
            const Icon = meta.icon;
            return (
              <article
                key={item.id}
                className="eco-surface eco-surface-interactive flex flex-col justify-between gap-3.5 rounded-[24px] p-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${meta.cls}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{meta.label}</span>
                      </span>
                      <span className="rounded-lg bg-[#F3F5F2] px-2 py-0.5 font-mono text-[11px] font-bold text-[#33443B] dark:bg-[#19231E] dark:text-[#B4C4BC]">
                        {item.marking}
                      </span>
                    </div>

                    <div className="shrink-0 rounded-2xl bg-[#F5F7F5] p-1.5 dark:bg-[#19231E]">
                      <FractionIllustration fractionId={item.fractionId ?? 'other'} size={34} />
                    </div>
                  </div>

                  <h3 className="text-base font-extrabold leading-snug text-[#111C17] dark:text-[#ECF2EE]">
                    {item.name}
                  </h3>

                  <p className="text-xs leading-relaxed text-[#44544C] dark:text-[#B4C4BC]">
                    <span className="font-bold text-[#111C17] dark:text-[#ECF2EE]">
                      Что сделать:{' '}
                    </span>
                    {item.prepSteps[0]}
                  </p>

                  <p className="text-xs leading-relaxed text-[#607067] dark:text-[#8CA397]">
                    <span className="font-bold text-[#147A4F] dark:text-emerald-400">
                      Где сдать:{' '}
                    </span>
                    {item.izhevskNote}
                  </p>

                  {item.ecoAlternative && (
                    <p className="rounded-xl bg-emerald-500/8 px-3 py-2 text-xs leading-relaxed text-[#147A4F] dark:bg-emerald-400/10 dark:text-emerald-300">
                      <span className="font-bold">Чем заменить: </span>
                      {item.ecoAlternative}
                    </p>
                  )}
                </div>

                {item.fractionId && (
                  <button
                    type="button"
                    onClick={() => onShowFractionOnMap(item.fractionId!)}
                    className="inline-flex cursor-pointer items-center justify-between rounded-xl bg-[#EEF6F1] px-3.5 py-2.5 text-xs font-bold text-[#14532D] transition hover:bg-[#147A4F] hover:text-white dark:bg-[#152A21] dark:text-emerald-300 dark:hover:bg-emerald-400 dark:hover:text-[#0A0F0D]"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>На карте: {FRACTIONS[item.fractionId].shortLabel}</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Interactive Resin Decoder 1-7 */}
      <div className="eco-surface rounded-[24px] p-4 sm:rounded-[28px] sm:p-6">
        <div className="mb-3.5 sm:mb-4">
          <h2 className="font-display text-base font-bold text-[#111C17] sm:text-lg dark:text-[#ECF2EE]">
            Шпаргалка по цифрам на пластике (1–7)
          </h2>
          <p className="text-xs text-[#607067] dark:text-[#8CA397]">
            Нажмите на любую цифру, чтобы узнать детали приёма в Ижевске
          </p>
        </div>

        <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-4 sm:gap-3 sm:overflow-visible sm:pb-0 lg:grid-cols-7">
          {RESIN_CODES.slice(0, 7).map((rc) => {
            const active = selectedResin.code === rc.code;
            const ok = rc.acceptedInIzhevsk !== 'no';
            return (
              <button
                key={rc.code}
                type="button"
                onClick={() => setSelectedResinCode(rc.code)}
                className={`flex min-w-[100px] shrink-0 cursor-pointer flex-col items-center rounded-2xl border p-3 text-center transition-all sm:min-w-0 sm:p-3.5 ${
                  active
                    ? 'border-[#147A4F] bg-[#EDF7F1] shadow-sm -translate-y-0.5 dark:border-emerald-400 dark:bg-[#152921]'
                    : ok
                      ? 'border-emerald-600/15 bg-[#F6FAF7] hover:border-emerald-600/40 dark:border-emerald-400/15 dark:bg-[#111F19]'
                      : 'border-rose-500/20 bg-rose-50/50 hover:border-rose-400 dark:border-rose-900/40 dark:bg-rose-950/20'
                }`}
              >
                <ResinTriangleSvg code={rc.code} accepted={rc.acceptedInIzhevsk} size={46} />
                <span className="mt-1 font-mono text-xs font-extrabold text-[#111C17] dark:text-[#ECF2EE]">
                  {rc.symbol.split(' / ')[0]}
                </span>
                <span
                  className={`mt-1 text-[11px] font-bold ${
                    rc.acceptedInIzhevsk === 'yes'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : rc.acceptedInIzhevsk === 'partial'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {rc.acceptedInIzhevsk === 'yes'
                    ? 'Сдаётся'
                    : rc.acceptedInIzhevsk === 'partial'
                      ? 'Выборочно'
                      : 'Не берут'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Expanded Resin Detail */}
        <div
          key={selectedResin.code}
          className="animate-tab-enter mt-4 flex flex-col justify-between gap-4 rounded-2xl bg-[#F6F8F5] p-4 sm:flex-row sm:items-center dark:bg-[#0D1511]"
        >
          <div className="flex items-start gap-3.5">
            <div className="shrink-0 rounded-2xl bg-white p-2 shadow-xs dark:bg-[#16211C]">
              <ResinTriangleSvg
                code={selectedResin.code}
                accepted={selectedResin.acceptedInIzhevsk}
                size={50}
              />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-extrabold text-[#111C17] dark:text-[#ECF2EE]">
                  {selectedResin.symbol}
                </span>
                <span className="text-xs font-semibold text-[#607067] dark:text-[#8CA397]">
                  — {selectedResin.name}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#33443B] dark:text-[#CBD5CF]">
                {selectedResin.notes}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {selectedResin.examples.map((ex) => (
                  <span
                    key={ex}
                    className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#33443B] shadow-2xs dark:bg-[#19231E] dark:text-[#CBD5CF]"
                  >
                    <Sparkles className="h-3 w-3 text-[#147A4F] dark:text-emerald-400" />
                    {ex}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {selectedResin.fractionId && (
            <button
              type="button"
              onClick={() => onShowFractionOnMap(selectedResin.fractionId!)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#147A4F] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#0F6340] dark:bg-emerald-400 dark:text-[#0A0F0D]"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Точки на карте</span>
            </button>
          )}
        </div>
      </div>

      <SortingGameModal
        open={gameOpen}
        onClose={() => setGameOpen(false)}
        onWinCelebrate={onCelebrate}
      />
    </section>
  );
};
