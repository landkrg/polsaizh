import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Flame,
  Heart,
  Pause,
  Play,
  Recycle,
  RefreshCw,
  Timer,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import type { FractionId } from '../types/eco';
import { FractionIllustration, IzhikMascotSvg } from './EcoIllustrations';

type BinId = 'recycle' | 'special' | 'trash';

interface GameItem {
  id: string;
  title: string;
  detail: string;
  fractionId?: FractionId;
  bin: BinId;
  explanation: string;
}

const GAME_ITEMS: GameItem[] = [
  {
    id: 'pet-water',
    title: 'Пластиковая бутылка от воды',
    detail: 'Маркировка 1 PET, пустая и смятая',
    fractionId: 'plastic',
    bin: 'recycle',
    explanation: 'ПЭТ-бутылки 1 принимают в Экодомах, фандоматах и жёлтых сетках Ижевска.',
  },
  {
    id: 'receipt',
    title: 'Бумажный кассовый чек',
    detail: 'Лента из магазина на термобумаге',
    fractionId: 'paper',
    bin: 'trash',
    explanation: 'Чеки покрыты бисфенолом (BPA) и портят макулатуру — отправляются в обычный бак.',
  },
  {
    id: 'battery-aa',
    title: 'Села батарейка АА',
    detail: 'Пальчиковый элемент питания',
    fractionId: 'batteries',
    bin: 'special',
    explanation: 'Батарейки нельзя в обычный мусор — сдавайте в спецбоксы магазинов или Экодома.',
  },
  {
    id: 'coffee-cup',
    title: 'Одноразовый стаканчик от кофе',
    detail: 'Картон с внутренним пластиковым слоем',
    fractionId: 'paper',
    bin: 'trash',
    explanation: 'Внутренняя плёнка не даёт переработать стаканчик с бумагой — берите термокружку.',
  },
  {
    id: 'alu-can',
    title: 'Алюминиевая банка',
    detail: 'Ополоснутая банка 41 ALU',
    fractionId: 'metal',
    bin: 'recycle',
    explanation: 'Алюминий перерабатывается бесконечно и высоко ценится в Экодомах (~20 ₽/кг).',
  },
  {
    id: 'jeans',
    title: 'Чистые джинсы в хорошем состоянии',
    detail: 'Стали малы, но ещё послужат',
    fractionId: 'clothes',
    bin: 'special',
    explanation: 'Отдайте в боксы и центры «БлагоДарю» или «БУлавку» на ул. Пастухова, 41.',
  },
  {
    id: 'tetrapak',
    title: 'Пакет от молока Тетра Пак',
    detail: 'Промыт, разрезан и сложен плоско',
    fractionId: 'tetrapak',
    bin: 'recycle',
    explanation: 'Чистый и плоский Тетра Пак принимают в Экодомах Ижевска.',
  },
  {
    id: 'ceramic-mug',
    title: 'Разбитая керамическая кружка',
    detail: 'Фаянс с отколотой ручкой',
    fractionId: 'glass',
    bin: 'trash',
    explanation: 'Керамика и фарфор несовместимы со стеклотарой при переплавке.',
  },
  {
    id: 'caps-hdpe',
    title: 'Крышечки от бутылок №2 и №5',
    detail: 'Чистые пластиковые крышки',
    fractionId: 'caps',
    bin: 'recycle',
    explanation: 'Собираются в уличных сердцах «Ижевские крышечки» и в Экодомах.',
  },
  {
    id: 'oil-bottle',
    title: 'Бутылка от подсолнечного масла',
    detail: 'Сполоснута и высушена (1 PET)',
    fractionId: 'plastic',
    bin: 'recycle',
    explanation: 'Экодома Ижевска принимают чистые ПЭТ-бутылки из-под растительного масла.',
  },
  {
    id: 'cfl-lamp',
    title: 'Перегоревшая люминесцентная лампа',
    detail: 'Энергосберегающая трубка со ртутью',
    fractionId: 'hazardous',
    bin: 'special',
    explanation: 'Опасный отход: сдаётся в целости через вашу УК/ТСЖ или спецприёмку.',
  },
  {
    id: 'cardboard',
    title: 'Сухая картонная коробка',
    detail: 'Без скотча и следов жира',
    fractionId: 'paper',
    bin: 'recycle',
    explanation: 'Отличная макулатура — сложите плоско и сдайте в Экодом.',
  },
  {
    id: 'blister',
    title: 'Пустой блистер от таблеток',
    detail: 'Спайка фольги и пластика ПВХ (3)',
    fractionId: 'other',
    bin: 'trash',
    explanation: 'Сложный композит с ПВХ в Ижевске не перерабатывается — в обычный бак.',
  },
  {
    id: 'glass-jar',
    title: 'Стеклянная банка от варенья',
    detail: 'Чистая, без металлической крышки',
    fractionId: 'glass',
    bin: 'recycle',
    explanation: 'Стекло можно переплавлять многократно — принимают Экодома и пункты стекла.',
  },
];

const BINS: Array<{
  id: BinId;
  keyHint: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  baseCls: string;
  hoverCls: string;
}> = [
  {
    id: 'recycle',
    keyHint: '1 / ←',
    title: 'В переработку',
    subtitle: 'Экодом, сетка, фандомат',
    icon: Recycle,
    baseCls:
      'border-emerald-500/25 bg-emerald-500/10 text-emerald-900 dark:border-emerald-400/25 dark:bg-emerald-500/12 dark:text-emerald-200',
    hoverCls:
      'border-emerald-500 bg-emerald-500/22 scale-[1.03] shadow-lg shadow-emerald-500/15',
  },
  {
    id: 'special',
    keyHint: '2 / ↓',
    title: 'Спецбокс / БлагоДарю',
    subtitle: 'Батарейки, одежда, лампы',
    icon: AlertTriangle,
    baseCls:
      'border-amber-500/25 bg-amber-500/10 text-amber-900 dark:border-amber-400/25 dark:bg-amber-500/12 dark:text-amber-200',
    hoverCls:
      'border-amber-500 bg-amber-500/22 scale-[1.03] shadow-lg shadow-amber-500/15',
  },
  {
    id: 'trash',
    keyHint: '3 / →',
    title: 'В обычный бак',
    subtitle: 'Не перерабатывается',
    icon: Trash2,
    baseCls:
      'border-rose-500/25 bg-rose-500/10 text-rose-900 dark:border-rose-400/25 dark:bg-rose-500/12 dark:text-rose-200',
    hoverCls:
      'border-rose-500 bg-rose-500/22 scale-[1.03] shadow-lg shadow-rose-500/15',
  },
];

function shuffleItems(list: GameItem[]): GameItem[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 10);
}

interface SortingGameModalProps {
  open: boolean;
  onClose: () => void;
  onWinCelebrate: () => void;
}

const ITEM_DURATION_MS = 7000;

export const SortingGameModal: React.FC<SortingGameModalProps> = ({
  open,
  onClose,
  onWinCelebrate,
}) => {
  const [deck, setDeck] = useState<GameItem[]>(() => shuffleItems(GAME_ITEMS));
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('eco-izhevsk-sorter-best') || '0');
    } catch {
      return 0;
    }
  });
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakes, setMistakes] = useState<Array<{ item: GameItem; reason: string }>>([]);
  const [timedMode, setTimedMode] = useState(true);
  const [paused, setPaused] = useState(false);
  const [timeLeftMs, setTimeLeftMs] = useState(ITEM_DURATION_MS);
  const [phase, setPhase] = useState<'playing' | 'ended'>('playing');

  const [feedback, setFeedback] = useState<{
    id: number;
    ok: boolean;
    bin: BinId;
    pointsText: string;
    message: string;
  } | null>(null);

  // Pointer drag state
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number } | null>(null);
  const [hoveredBin, setHoveredBin] = useState<BinId | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const binRefs = useRef<Record<BinId, HTMLButtonElement | null>>({
    recycle: null,
    special: null,
    trash: null,
  });

  const currentItem = deck[index];

  const resetGame = useCallback(() => {
    setDeck(shuffleItems(GAME_ITEMS));
    setIndex(0);
    setScore(0);
    setLives(3);
    setStreak(0);
    setCorrectCount(0);
    setMistakes([]);
    setPaused(false);
    setTimeLeftMs(ITEM_DURATION_MS);
    setPhase('playing');
    setFeedback(null);
    setDragOffset(null);
    setHoveredBin(null);
  }, []);

  useEffect(() => {
    if (open) {
      resetGame();
    }
  }, [open, resetGame]);

  const finishGame = useCallback(
    (finalScore: number) => {
      setPhase('ended');
      if (finalScore > bestScore) {
        setBestScore(finalScore);
        try {
          localStorage.setItem('eco-izhevsk-sorter-best', String(finalScore));
        } catch {}
      }
      if (finalScore >= 50) {
        onWinCelebrate();
      }
    },
    [bestScore, onWinCelebrate]
  );

  const handleAnswer = useCallback(
    (chosenBin: BinId | 'timeout') => {
      if (phase !== 'playing' || !currentItem) return;

      const isOk = chosenBin === currentItem.bin;
      const nextStreak = isOk ? streak + 1 : 0;
      const multiplier = Math.min(3, 1 + Math.floor(streak / 3));
      const gained = isOk ? 10 * multiplier : 0;
      const nextScore = score + gained;
      const nextLives = isOk ? lives : lives - 1;

      if (isOk) {
        setScore(nextScore);
        setStreak(nextStreak);
        setCorrectCount((c) => c + 1);
        setFeedback({
          id: Date.now(),
          ok: true,
          bin: currentItem.bin,
          pointsText: `+${gained}${multiplier > 1 ? ` (×${multiplier})` : ''}`,
          message: currentItem.explanation,
        });
      } else {
        setStreak(0);
        setLives(nextLives);
        const reason =
          chosenBin === 'timeout'
            ? `Время вышло — ${currentItem.explanation}`
            : currentItem.explanation;
        setMistakes((prev) => [...prev, { item: currentItem, reason }]);
        setFeedback({
          id: Date.now(),
          ok: false,
          bin: currentItem.bin,
          pointsText: '−1 ❤️',
          message: reason,
        });
      }

      setDragOffset(null);
      setHoveredBin(null);
      dragStartRef.current = null;

      if (nextLives <= 0 || index + 1 >= deck.length) {
        finishGame(nextScore);
      } else {
        setIndex((i) => i + 1);
        setTimeLeftMs(ITEM_DURATION_MS);
      }
    },
    [phase, currentItem, streak, score, lives, index, deck.length, finishGame]
  );

  // Countdown tick in timed mode
  useEffect(() => {
    if (!open || phase !== 'playing' || !timedMode || paused) return;

    const timerId = window.setInterval(() => {
      setTimeLeftMs((prev) => {
        if (prev <= 100) {
          return 0;
        }
        return prev - 100;
      });
    }, 100);

    return () => window.clearInterval(timerId);
  }, [open, phase, timedMode, paused]);

  // Trigger timeout cleanly when timeLeftMs reaches 0
  useEffect(() => {
    if (open && phase === 'playing' && timedMode && timeLeftMs === 0) {
      handleAnswer('timeout');
    }
  }, [open, phase, timedMode, timeLeftMs, handleAnswer]);

  // Keyboard shortcuts: 1/2/3 or Left/Down/Right
  useEffect(() => {
    if (!open || phase !== 'playing') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === '1' || e.key === 'ArrowLeft') {
        e.preventDefault();
        handleAnswer('recycle');
      } else if (e.key === '2' || e.key === 'ArrowDown') {
        e.preventDefault();
        handleAnswer('special');
      } else if (e.key === '3' || e.key === 'ArrowRight') {
        e.preventDefault();
        handleAnswer('trash');
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, phase, handleAnswer, onClose]);

  const detectBinAtPoint = (clientX: number, clientY: number): BinId | null => {
    for (const bin of BINS) {
      const el = binRefs.current[bin.id];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      ) {
        return bin.id;
      }
    }
    return null;
  };

  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'playing') return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    dragStartRef.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
    setDragOffset({ x: 0, y: 0 });
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || dragStartRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setDragOffset({ x: dx, y: dy });
    setHoveredBin(detectBinAtPoint(e.clientX, e.clientY));
  };

  const handleCardPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || dragStartRef.current.pointerId !== e.pointerId) return;
    const dropBin = detectBinAtPoint(e.clientX, e.clientY);
    dragStartRef.current = null;
    setDragOffset(null);
    setHoveredBin(null);
    if (dropBin) {
      handleAnswer(dropBin);
    }
  };

  const handleCardPointerCancel = () => {
    dragStartRef.current = null;
    setDragOffset(null);
    setHoveredBin(null);
  };

  if (!open) return null;

  const timePct = Math.max(0, Math.min(100, (timeLeftMs / ITEM_DURATION_MS) * 100));

  return createPortal(
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="eco-surface animate-tab-enter relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[24px] p-4 sm:rounded-[28px] sm:p-6">
        {/* Top HUD */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#147A4F] px-3 py-1 font-mono text-xs font-extrabold text-white dark:bg-emerald-400 dark:text-[#0A0F0D]">
              {score} очков
            </span>
            {streak >= 2 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-700 dark:text-amber-300">
                <Flame className="h-3.5 w-3.5" />
                Серия ×{streak}
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-black/[0.045] px-2.5 py-1 text-xs font-bold text-[#54655C] dark:bg-white/[0.06] dark:text-[#96ACA0]">
              {Math.min(index + 1, deck.length)} / {deck.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Hearts */}
            <div className="flex items-center gap-1 rounded-full bg-rose-500/10 px-2.5 py-1">
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  className={`h-4 w-4 transition-transform ${
                    i < lives
                      ? 'fill-rose-500 text-rose-500 scale-100'
                      : 'text-rose-500/25 scale-90'
                  }`}
                />
              ))}
            </div>

            {phase === 'playing' && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setTimedMode((t) => !t);
                    setTimeLeftMs(ITEM_DURATION_MS);
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                    timedMode
                      ? 'bg-emerald-500/12 text-[#147A4F] dark:text-emerald-300'
                      : 'bg-black/[0.05] text-[#607067] dark:bg-white/[0.06] dark:text-[#96ACA0]'
                  }`}
                  title="Переключить режим таймера"
                >
                  <Timer className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{timedMode ? 'На время' : 'Без таймера'}</span>
                </button>

                {timedMode && (
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-black/[0.05] text-[#44544C] hover:bg-black/[0.09] dark:bg-white/[0.06] dark:text-[#ECF2EE]"
                    aria-label={paused ? 'Продолжить' : 'Пауза'}
                  >
                    {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  </button>
                )}
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть игру"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-black/[0.05] text-[#44544C] hover:bg-black/[0.09] dark:bg-white/[0.06] dark:text-[#ECF2EE]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {phase === 'ended' ? (
          <div className="mt-5 space-y-5">
            <div className="flex flex-col items-center rounded-2xl bg-[#F4F7F5] p-6 text-center dark:bg-[#0D1511]">
              <div className="animate-mascot-bounce">
                <IzhikMascotSvg size={88} mood={score >= 50 ? 'cheer' : 'happy'} />
              </div>
              <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-emerald-500/12 px-3.5 py-1 text-xs font-bold text-[#147A4F] dark:text-emerald-300">
                <Trophy className="h-4 w-4" />
                <span>Рекорд: {Math.max(bestScore, score)} очков</span>
              </div>
              <h3 className="font-display mt-3 text-2xl font-bold text-[#111C17] dark:text-[#ECF2EE]">
                {score} очков · {correctCount} из {deck.length}
              </h3>
              <p className="mt-1 text-xs text-[#607067] dark:text-[#8CA397]">
                {lives <= 0
                  ? 'Закончились сердечки! Попробуйте ещё раз — спорные предметы быстро запоминаются.'
                  : 'Раунд завершён! Отличная реакция в сортировке.'}
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={resetGame}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#147A4F] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#0F6340] dark:bg-emerald-400 dark:text-[#0A0F0D]"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Играть снова</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-xl border border-black/[0.08] bg-white px-5 py-2.5 text-xs font-bold text-[#111C17] dark:border-white/[0.1] dark:bg-[#19231E] dark:text-[#ECF2EE]"
                >
                  К определителю
                </button>
              </div>
            </div>

            {mistakes.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#607067] dark:text-[#8CA397]">
                  Что стоит запомнить ({mistakes.length})
                </p>
                <div className="max-h-40 space-y-2 overflow-y-auto pr-1">
                  {mistakes.map((m, idx) => (
                    <div
                      key={`${m.item.id}-${idx}`}
                      className="rounded-xl bg-[#F6F8F5] p-3 text-xs dark:bg-[#0D1511]"
                    >
                      <p className="font-bold text-[#111C17] dark:text-[#ECF2EE]">
                        {m.item.title}
                      </p>
                      <p className="mt-0.5 text-[#54655C] dark:text-[#96ACA0]">{m.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {/* Timer Bar */}
            {timedMode && (
              <div className="h-1.5 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
                <div
                  className={`h-full rounded-full transition-[width] duration-100 ease-linear ${
                    timePct < 30
                      ? 'bg-rose-500'
                      : timePct < 60
                        ? 'bg-amber-500'
                        : 'bg-[#147A4F] dark:bg-emerald-400'
                  }`}
                  style={{ width: `${timePct}%` }}
                />
              </div>
            )}

            {/* Interactive Stage */}
            <div className="relative flex min-h-[132px] flex-col items-center justify-center rounded-2xl bg-[#F4F7F5] p-3 sm:min-h-[168px] sm:p-4 dark:bg-[#0D1511]">
              {/* Mascot corner */}
              <div className="pointer-events-none absolute left-3 top-3 hidden sm:block">
                <IzhikMascotSvg
                  size={48}
                  mood={feedback ? (feedback.ok ? 'cheer' : 'thinking') : 'idle'}
                />
              </div>

              {/* Floating Score / Feedback Pop */}
              {feedback && (
                <div
                  key={feedback.id}
                  className={`animate-score-float pointer-events-none absolute right-4 top-3 rounded-full px-3 py-1 text-xs font-extrabold shadow-sm ${
                    feedback.ok
                      ? 'bg-emerald-500 text-white'
                      : 'bg-rose-500 text-white'
                  }`}
                >
                  {feedback.pointsText}
                </div>
              )}

              {paused ? (
                <div className="text-center">
                  <p className="font-display text-base font-bold text-[#111C17] dark:text-[#ECF2EE]">
                    Пауза
                  </p>
                  <button
                    type="button"
                    onClick={() => setPaused(false)}
                    className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#147A4F] px-4 py-2 text-xs font-bold text-white"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Продолжить
                  </button>
                </div>
              ) : (
                currentItem && (
                  <div
                    key={currentItem.id}
                    onPointerDown={handleCardPointerDown}
                    onPointerMove={handleCardPointerMove}
                    onPointerUp={handleCardPointerUp}
                    onPointerCancel={handleCardPointerCancel}
                    style={
                      dragOffset
                        ? {
                            transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) rotate(${Math.max(
                              -8,
                              Math.min(8, dragOffset.x * 0.04)
                            )}deg)`,
                            cursor: 'grabbing',
                            zIndex: 30,
                          }
                        : { cursor: 'grab' }
                    }
                    className={`eco-surface select-none touch-none flex w-full max-w-md items-center gap-4 rounded-2xl p-4 shadow-md transition-shadow ${
                      feedback && !feedback.ok ? 'animate-shake-wrong' : ''
                    }`}
                  >
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#F4F7F5] dark:bg-[#19231E]">
                      <FractionIllustration
                        fractionId={currentItem.fractionId ?? 'other'}
                        size={44}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#147A4F] dark:text-emerald-400">
                        Перетащите или нажмите на бак
                      </span>
                      <h3 className="font-display mt-0.5 text-sm font-bold leading-snug text-[#111C17] dark:text-[#ECF2EE] sm:text-base">
                        {currentItem.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#607067] dark:text-[#8CA397]">
                        {currentItem.detail}
                      </p>
                    </div>
                  </div>
                )
              )}

              {/* Live last-action explanation ribbon */}
              {feedback && (
                <p
                  key={`msg-${feedback.id}`}
                  className={`mt-3 text-center text-[11px] font-semibold ${
                    feedback.ok
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {feedback.ok ? '✓ ' : '✕ '}
                  {feedback.message}
                </p>
              )}
            </div>

            {/* 3 Interactive Drop Bins */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {BINS.map((bin) => {
                const Icon = bin.icon;
                const isHovered = hoveredBin === bin.id;
                return (
                  <button
                    key={bin.id}
                    ref={(el) => {
                      binRefs.current[bin.id] = el;
                    }}
                    type="button"
                    disabled={paused}
                    onClick={() => handleAnswer(bin.id)}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border p-3.5 text-center transition-all duration-150 active:scale-95 ${
                      bin.baseCls
                    } ${isHovered ? bin.hoverCls : 'hover:-translate-y-0.5 hover:shadow-sm'}`}
                  >
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                    <span className="mt-1 text-xs font-extrabold sm:mt-1.5">{bin.title}</span>
                    <span className="mt-0.5 text-[10px] opacity-80">{bin.subtitle}</span>
                    <span className="mt-1.5 hidden rounded-full bg-black/[0.06] px-2 py-0.5 font-mono text-[9px] font-bold opacity-75 sm:inline-block dark:bg-white/[0.08]">
                      {bin.keyHint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
