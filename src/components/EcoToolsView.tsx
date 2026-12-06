import React, { useMemo, useState } from 'react';
import {
  Award,
  Calculator,
  CheckCircle2,
  Coins,
  Droplets,
  History,
  Leaf,
  Lock,
  MapPin,
  Plus,
  Trash2,
  TreePine,
  Wind,
} from 'lucide-react';
import { DEFAULT_HABITS } from '../data/academyData';
import { FRACTIONS, FRACTION_LIST } from '../data/fractions';
import type { EcoLogEntry, FractionId } from '../types/eco';
import {
  EcoImpactDiorama,
  FractionIllustration,
  IzhikMascotSvg,
} from './EcoIllustrations';

interface EcoToolsViewProps {
  completedHabitsToday: string[];
  onToggleHabit: (habitId: string) => void;
  logs: EcoLogEntry[];
  onAddLog: (entry: Omit<EcoLogEntry, 'id' | 'date'>) => void;
  onRemoveLog: (id: string) => void;
  onOpenEcodomsOnMap: () => void;
  completedLessonsCount?: number;
  bestQuizScore?: number;
}

const CALC_ITEMS: Array<{
  id: FractionId;
  label: string;
  priceRub: number;
  maxKg: number;
  hint: string;
}> = [
  { id: 'metal', label: 'Алюминиевые банки', priceRub: 20, maxKg: 15, hint: '~20 ₽/кг' },
  { id: 'plastic', label: 'ПЭТ-бутылки и плёнка', priceRub: 5, maxKg: 30, hint: '~5 ₽/кг' },
  { id: 'paper', label: 'Макулатура и картон', priceRub: 3, maxKg: 50, hint: '1–5 ₽/кг' },
  { id: 'glass', label: 'Стеклянные банки и бутылки', priceRub: 1, maxKg: 40, hint: '~1 ₽/кг' },
  { id: 'caps', label: 'Пластиковые крышечки / канистры', priceRub: 1, maxKg: 10, hint: '~1 ₽/кг' },
  { id: 'tetrapak', label: 'Тетра Пак (чистый и плоский)', priceRub: 1, maxKg: 15, hint: '~1 ₽/кг' },
];

export const EcoToolsView: React.FC<EcoToolsViewProps> = ({
  completedHabitsToday,
  onToggleHabit,
  logs,
  onAddLog,
  onRemoveLog,
  onOpenEcodomsOnMap,
  completedLessonsCount = 0,
  bestQuizScore = 0,
}) => {
  const [weights, setWeights] = useState<Record<string, number>>({
    metal: 1.5,
    plastic: 4,
    paper: 8,
    glass: 5,
    caps: 0.5,
    tetrapak: 1,
  });

  const [newLogFraction, setNewLogFraction] = useState<FractionId>('plastic');
  const [newLogWeight, setNewLogWeight] = useState('2.5');
  const [newLogPoint, setNewLogPoint] = useState('Экодом у ТРЦ «Талисман» (Холмогорова, 11)');

  const calcTotals = useMemo(() => {
    let rub = 0;
    let totalKg = 0;
    let co2 = 0;
    let water = 0;
    for (const item of CALC_ITEMS) {
      const w = weights[item.id] ?? 0;
      const meta = FRACTIONS[item.id];
      totalKg += w;
      rub += w * item.priceRub;
      co2 += w * meta.co2SavedPerKg;
      water += w * meta.waterSavedPerKg;
    }
    const treesSaved = ((weights.paper ?? 0) / 1000) * 17;
    return { rub, totalKg, co2, water, treesSaved };
  }, [weights]);

  const totalLoggedKg = useMemo(
    () => logs.reduce((acc, item) => acc + item.weightKg, 0),
    [logs]
  );

  const cityAchievements = useMemo(
    () => [
      {
        id: 'pond-keeper',
        title: 'Хранитель Пруда',
        desc: 'Записать сдачу в дневник',
        unlocked: logs.length >= 1,
        accent: 'from-sky-500/15 to-cyan-500/10 text-sky-800 dark:text-sky-300 border-sky-500/25',
      },
      {
        id: 'kirov-park',
        title: 'Друг Парка Кирова',
        desc: '3+ привычки за день',
        unlocked: completedHabitsToday.length >= 3,
        accent: 'from-emerald-500/15 to-teal-500/10 text-emerald-800 dark:text-emerald-300 border-emerald-500/25',
      },
      {
        id: 'ecodom-master',
        title: 'Мастер Экодома',
        desc: 'Сдать от 5 кг сырья',
        unlocked: totalLoggedKg >= 5,
        accent: 'from-amber-500/15 to-orange-500/10 text-amber-800 dark:text-amber-300 border-amber-500/25',
      },
      {
        id: 'izhevsk-pro',
        title: 'Знаток Ижевска',
        desc: '2+ урока или тест на 6+',
        unlocked: completedLessonsCount >= 2 || bestQuizScore >= 6,
        accent: 'from-violet-500/15 to-purple-500/10 text-violet-800 dark:text-violet-300 border-violet-500/25',
      },
    ],
    [logs.length, completedHabitsToday.length, totalLoggedKg, completedLessonsCount, bestQuizScore]
  );

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const w = Number.parseFloat(newLogWeight);
    if (!Number.isFinite(w) || w <= 0) return;
    onAddLog({
      fractionId: newLogFraction,
      weightKg: w,
      pointTitle: newLogPoint.trim() || 'Пункт приёма в Ижевске',
    });
    setNewLogWeight('1.5');
  };

  return (
    <section className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
        {/* Calculator + Interactive Diorama + Clean Impact Bento */}
        <div className="eco-surface rounded-[22px] p-4 sm:rounded-[28px] sm:p-6 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-xs font-bold text-[#147A4F] dark:bg-emerald-400/15 dark:text-emerald-300">
                <Calculator className="h-3.5 w-3.5" />
                <span>Тарифы Экодомов Ижевска</span>
              </span>
              <h1 className="font-display mt-2 text-lg font-bold text-[#111C17] sm:text-xl dark:text-[#ECF2EE]">
                Калькулятор сдачи и экоследа
              </h1>
              <p className="mt-0.5 text-xs text-[#607067] dark:text-[#8CA397]">
                Передвигайте ползунки — оцените выплату и вклад для природы Удмуртии
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenEcodomsOnMap}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#147A4F] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#0F6340] dark:bg-emerald-400 dark:text-[#0A0F0D]"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Открыть карту</span>
            </button>
          </div>

          <div className="mb-5">
            <EcoImpactDiorama
              totalKg={calcTotals.totalKg}
              treesSaved={calcTotals.treesSaved}
              waterLiters={calcTotals.water}
            />
          </div>

          <div className="space-y-3.5">
            {CALC_ITEMS.map((item) => {
              const val = weights[item.id] ?? 0;
              return (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="hidden shrink-0 rounded-2xl bg-[#F5F7F5] p-1.5 sm:block dark:bg-[#0D1511]">
                    <FractionIllustration fractionId={item.id} size={32} />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="min-w-0 font-bold text-[#111C17] dark:text-[#ECF2EE]">
                        {item.label}{' '}
                        <span className="font-normal text-[#84928A]">({item.hint})</span>
                      </span>
                      <span className="shrink-0 whitespace-nowrap font-mono font-bold text-[#147A4F] dark:text-emerald-400">
                        {val.toFixed(1)} кг · {(val * item.priceRub).toFixed(0)} ₽
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={item.maxKg}
                      step={0.5}
                      value={val}
                      onChange={(e) =>
                        setWeights((prev) => ({
                          ...prev,
                          [item.id]: Number(e.target.value),
                        }))
                      }
                      className="eco-slider w-full cursor-pointer"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-amber-500/20 bg-amber-500/8 p-3.5 dark:bg-amber-400/10">
              <Coins className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <p className="mt-1.5 font-display text-lg font-extrabold text-amber-900 dark:text-amber-200">
                ~{calcTotals.rub.toFixed(0)} ₽
              </p>
              <p className="text-[11px] font-semibold text-amber-800/80 dark:text-amber-300/80">
                За {calcTotals.totalKg.toFixed(1)} кг
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/8 p-3.5 dark:bg-emerald-400/10">
              <Wind className="h-4 w-4 text-[#147A4F] dark:text-emerald-400" />
              <p className="mt-1.5 font-display text-lg font-extrabold text-[#111C17] dark:text-[#ECF2EE]">
                {calcTotals.co2.toFixed(1)} кг
              </p>
              <p className="text-[11px] font-semibold text-[#54655C] dark:text-[#96ACA0]">
                CO₂ сохранено
              </p>
            </div>

            <div className="rounded-2xl border border-sky-500/20 bg-sky-500/8 p-3.5 dark:bg-sky-400/10">
              <Droplets className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              <p className="mt-1.5 font-display text-lg font-extrabold text-sky-900 dark:text-sky-200">
                {Math.round(calcTotals.water)} л
              </p>
              <p className="text-[11px] font-semibold text-sky-800/80 dark:text-sky-300/80">
                Воды сбережено
              </p>
            </div>

            <div className="rounded-2xl border border-teal-500/20 bg-teal-500/8 p-3.5 dark:bg-teal-400/10">
              <TreePine className="h-4 w-4 text-teal-600 dark:text-teal-400" />
              <p className="mt-1.5 font-display text-lg font-extrabold text-teal-900 dark:text-teal-200">
                {calcTotals.treesSaved.toFixed(2)}
              </p>
              <p className="text-[11px] font-semibold text-teal-800/80 dark:text-teal-300/80">
                Деревьев спасено
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Habits + Achievements */}
        <div className="flex flex-col gap-4 sm:gap-5 lg:col-span-5">
          <div className="eco-surface rounded-[22px] p-4 sm:rounded-[28px] sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-xs font-bold text-[#147A4F] dark:bg-emerald-400/15 dark:text-emerald-300">
                  <Leaf className="h-3.5 w-3.5" />
                  <span>Чек-лист дня</span>
                </span>
                <h2 className="mt-2 text-lg font-extrabold text-[#111C17] dark:text-[#ECF2EE]">
                  Полезные эко-привычки
                </h2>
              </div>
              <span className="rounded-xl bg-[#F3F5F2] px-3 py-1 font-mono text-sm font-extrabold text-[#147A4F] dark:bg-[#19231E] dark:text-emerald-400">
                {completedHabitsToday.length} / {DEFAULT_HABITS.length}
              </span>
            </div>

            <div className="space-y-2">
              {DEFAULT_HABITS.map((habit) => {
                const done = completedHabitsToday.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => onToggleHabit(habit.id)}
                    className={`flex w-full cursor-pointer items-start gap-3 rounded-2xl border p-3 text-left transition ${
                      done
                        ? 'border-[#147A4F]/40 bg-[#EDF7F1] dark:border-emerald-400/40 dark:bg-[#152921]'
                        : 'border-black/[0.06] bg-[#F7F8F5] hover:border-emerald-700/25 dark:border-white/[0.06] dark:bg-[#0D1511]'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-5 w-5 shrink-0 transition ${
                        done
                          ? 'fill-[#147A4F] text-white dark:fill-emerald-400 dark:text-[#0A0F0D]'
                          : 'text-[#C2CBC6] dark:text-[#33463E]'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <span
                        className={`block text-xs font-extrabold ${
                          done
                            ? 'text-[#147A4F] line-through dark:text-emerald-300'
                            : 'text-[#111C17] dark:text-[#ECF2EE]'
                        }`}
                      >
                        {habit.title}
                      </span>
                      <p className="mt-0.5 text-[11px] text-[#607067] dark:text-[#8CA397]">
                        {habit.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="eco-surface rounded-[22px] p-4 sm:rounded-[28px] sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-[#147A4F] dark:text-emerald-400" />
                <h2 className="text-base font-extrabold text-[#111C17] dark:text-[#ECF2EE]">
                  Достижения в городе
                </h2>
              </div>
              <span className="font-mono text-xs font-bold text-[#607067] dark:text-[#8CA397]">
                {cityAchievements.filter((a) => a.unlocked).length}/4
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {cityAchievements.map((ach) => (
                <div
                  key={ach.id}
                  className={`rounded-2xl border p-3 transition ${
                    ach.unlocked
                      ? `bg-gradient-to-br ${ach.accent} shadow-xs`
                      : 'border-black/[0.06] bg-[#F7F8F5] opacity-75 dark:border-white/[0.06] dark:bg-[#0D1511]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                      {ach.unlocked ? 'Открыто' : 'В процессе'}
                    </span>
                    {!ach.unlocked && <Lock className="h-3.5 w-3.5 text-[#84928A]" />}
                  </div>
                  <p className="mt-1 text-xs font-extrabold text-[#111C17] dark:text-[#ECF2EE]">
                    {ach.title}
                  </p>
                  <p className="mt-0.5 text-[10px] leading-snug text-[#607067] dark:text-[#8CA397]">
                    {ach.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Personal Dropoff Diary */}
      <div className="eco-surface rounded-[22px] p-4 sm:rounded-[28px] sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-[#147A4F] dark:text-emerald-400" />
            <h2 className="text-lg font-extrabold text-[#111C17] dark:text-[#ECF2EE]">
              Личный дневник сдач вторсырья
            </h2>
          </div>
          <span className="rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-extrabold text-[#147A4F] dark:bg-emerald-400/15 dark:text-emerald-300">
            Всего сдано: {totalLoggedKg.toFixed(1)} кг
          </span>
        </div>

        <form onSubmit={handleLogSubmit} className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-12">
          <select
            value={newLogFraction}
            onChange={(e) => setNewLogFraction(e.target.value as FractionId)}
            className="rounded-xl border border-black/[0.09] bg-[#F7F8F5] px-3 py-2 text-xs font-semibold outline-none dark:border-white/[0.09] dark:bg-[#0D1511] dark:text-white sm:col-span-3"
          >
            {FRACTION_LIST.map((f) => (
              <option key={f.id} value={f.id}>
                {f.shortLabel}
              </option>
            ))}
          </select>
          <input
            type="number"
            step="0.1"
            min="0.1"
            value={newLogWeight}
            onChange={(e) => setNewLogWeight(e.target.value)}
            placeholder="Вес, кг"
            className="rounded-xl border border-black/[0.09] bg-[#F7F8F5] px-3 py-2 text-xs font-semibold outline-none dark:border-white/[0.09] dark:bg-[#0D1511] dark:text-white sm:col-span-2"
          />
          <input
            type="text"
            value={newLogPoint}
            onChange={(e) => setNewLogPoint(e.target.value)}
            placeholder="Пункт в Ижевске..."
            className="rounded-xl border border-black/[0.09] bg-[#F7F8F5] px-3 py-2 text-xs outline-none dark:border-white/[0.09] dark:bg-[#0D1511] dark:text-white sm:col-span-5"
          />
          <button
            type="submit"
            className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#147A4F] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#0F6340] dark:bg-emerald-400 dark:text-[#0A0F0D] sm:col-span-2"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Записать</span>
          </button>
        </form>

        {logs.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-black/[0.12] bg-[#F7F8F5]/70 p-6 text-center dark:border-white/[0.1] dark:bg-[#0D1511]">
            <IzhikMascotSvg size={54} mood="idle" />
            <p className="max-w-md text-xs text-[#607067] dark:text-[#8CA397]">
              Пока записей нет. Вы можете добавлять сдачи здесь или прямо из карточки любого пункта на карте Ижевска.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {logs.map((entry) => {
              const frac = FRACTIONS[entry.fractionId];
              return (
                <div
                  key={entry.id}
                  className="animate-tab-enter flex items-center justify-between gap-3 rounded-2xl bg-[#F6F8F5] px-3.5 py-2.5 text-xs dark:bg-[#0D1511]"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="shrink-0 rounded-xl bg-white p-1 shadow-2xs dark:bg-[#19231E]">
                      <FractionIllustration fractionId={entry.fractionId} size={26} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-[#111C17] dark:text-[#ECF2EE]">
                          {frac.shortLabel} · {entry.weightKg} кг
                        </span>
                        <span className="text-[#84928A]">{entry.date}</span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-[#607067] dark:text-[#8CA397]">
                        {entry.pointTitle}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveLog(entry.id)}
                    title="Удалить запись"
                    className="cursor-pointer text-[#84928A] hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
