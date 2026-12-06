import React, { useState } from 'react';
import {
  AlertOctagon,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Lightbulb,
  PhoneCall,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  ACADEMY_LESSONS,
  EMERGENCY_GUIDES,
  IZHEVSK_INITIATIVES,
  QUIZ_QUESTIONS,
} from '../data/academyData';
import { LESSON_COVERS } from '../data/mediaGallery';
import { CityStampSeal, IzhikMascotSvg } from './EcoIllustrations';

interface EcoAcademyViewProps {
  completedLessons: string[];
  onToggleLessonComplete: (lessonId: string) => void;
  bestQuizScore: number;
  onSaveQuizScore: (score: number) => void;
}

export const EcoAcademyView: React.FC<EcoAcademyViewProps> = ({
  completedLessons,
  onToggleLessonComplete,
  bestQuizScore,
  onSaveQuizScore,
}) => {
  const [activeLessonId, setActiveLessonId] = useState(ACADEMY_LESSONS[0].id);
  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>({});

  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [currentScore, setCurrentScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const activeLesson =
    ACADEMY_LESSONS.find((l) => l.id === activeLessonId) ?? ACADEMY_LESSONS[0];
  const isLessonDone = completedLessons.includes(activeLesson.id);
  const progressPct = Math.round((completedLessons.length / ACADEMY_LESSONS.length) * 100);
  const currentQ = QUIZ_QUESTIONS[quizIndex];
  const coverMeta = LESSON_COVERS[activeLesson.id] ?? {
    image: '/images/izhevsk-park.jpg',
    stamp: 'ЭкоИжевск',
  };

  const handleAnswer = (optIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optIdx);
    if (optIdx === currentQ.correctIndex) {
      setCurrentScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 < QUIZ_QUESTIONS.length) {
      setQuizIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setQuizFinished(true);
      onSaveQuizScore(currentScore);
    }
  };

  const handleRestartQuiz = () => {
    setQuizIndex(0);
    setSelectedOption(null);
    setCurrentScore(0);
    setQuizFinished(false);
  };

  return (
    <section className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="eco-surface rounded-[22px] p-4 sm:rounded-[28px] sm:p-8">
        <div className="flex flex-col gap-4 sm:gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-1.5 sm:space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-bold text-[#147A4F] dark:bg-emerald-400/15 dark:text-emerald-300">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Мини-обучение</span>
            </span>
            <h1 className="font-display text-xl font-bold tracking-tight text-[#111C17] dark:text-[#ECF2EE] sm:text-3xl">
              Как заботиться об экологии каждый день
            </h1>
            <p className="text-xs text-[#607067] sm:text-sm dark:text-[#8CA397]">
              Принцип 5R, быстрая сортировка дома без 10 вёдер, бережный расход воды и локальные инициативы Ижевска.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-emerald-700/12 bg-gradient-to-br from-[#EEF7F1] to-[#F7FAF8] p-3.5 sm:p-4 dark:border-emerald-400/15 dark:from-[#12261E] dark:to-[#101C17]">
            <div className="shrink-0">
              <IzhikMascotSvg
                size={50}
                mood={completedLessons.length >= 3 ? 'cheer' : 'happy'}
              />
            </div>
            <div className="min-w-0 flex-1 sm:min-w-[175px]">
              <div className="flex items-center justify-between text-xs font-bold text-[#111C17] dark:text-[#ECF2EE]">
                <span>Пройдено тем</span>
                <span className="font-mono text-[#147A4F] dark:text-emerald-300">
                  {completedLessons.length} / {ACADEMY_LESSONS.length}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/[0.08] dark:bg-white/[0.1]">
                <div
                  className="h-full rounded-full bg-[#147A4F] transition-all duration-500 dark:bg-emerald-400"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              {bestQuizScore > 0 && (
                <p className="mt-1.5 text-[11px] font-semibold text-[#54655C] dark:text-[#96ACA0]">
                  Лучший тест: {bestQuizScore} из {QUIZ_QUESTIONS.length}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Lessons Split — horizontal swipe on mobile */}
      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
        <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1 lg:col-span-4 lg:flex-col lg:space-y-2.5 lg:gap-0 lg:overflow-visible lg:pb-0">
          {ACADEMY_LESSONS.map((lesson, idx) => {
            const active = lesson.id === activeLesson.id;
            const done = completedLessons.includes(lesson.id);
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => setActiveLessonId(lesson.id)}
                className={`flex w-[250px] shrink-0 cursor-pointer items-start gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200 sm:w-[270px] sm:p-4 lg:w-full ${
                  active
                    ? 'border-[#147A4F] bg-[#EDF7F1] shadow-sm dark:border-emerald-400 dark:bg-[#162921]'
                    : 'border-black/[0.07] bg-white hover:-translate-y-0.5 hover:border-emerald-700/25 dark:border-white/[0.07] dark:bg-[#121A16]'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                    done
                      ? 'bg-[#147A4F] text-white dark:bg-emerald-400 dark:text-[#0A0F0D]'
                      : active
                        ? 'bg-[#111C17] text-white dark:bg-white dark:text-[#0A0F0D]'
                        : 'bg-[#F3F5F2] text-[#54655C] dark:bg-[#1C2722] dark:text-[#96ACA0]'
                  }`}
                >
                  {done ? '✓' : idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-[#147A4F] dark:text-emerald-400">
                    <span>{lesson.badge}</span>
                    <span className="opacity-40">·</span>
                    <span className="inline-flex items-center gap-0.5 text-[#84928A]">
                      <Clock className="h-3 w-3" /> {lesson.durationMin} мин
                    </span>
                  </div>
                  <h3 className="mt-1 text-sm font-extrabold text-[#111C17] dark:text-[#ECF2EE]">
                    {lesson.title}
                  </h3>
                </div>
              </button>
            );
          })}
        </div>

        {/* Lesson Content */}
        <div
          key={activeLesson.id}
          className="eco-surface overflow-hidden rounded-[22px] sm:rounded-[28px] lg:col-span-8"
        >
          {/* Sleek Photo Header */}
          <div className="relative h-44 w-full overflow-hidden sm:h-56">
            <img
              src={coverMeta.image}
              alt={activeLesson.title}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <span className="absolute right-4 top-4 rounded-full bg-black/45 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
              {coverMeta.stamp}
            </span>
            <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {activeLesson.badge}
                </span>
                <h2 className="font-display mt-2 text-lg font-bold text-white sm:text-2xl">
                  {activeLesson.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onToggleLessonComplete(activeLesson.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold shadow-sm transition ${
                  isLessonDone
                    ? 'bg-emerald-400 text-[#0A0F0D]'
                    : 'bg-white/95 text-[#111C17] hover:bg-white'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{isLessonDone ? 'Изучено' : 'Отметить как изученное'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-5 p-6">
            <p className="text-sm font-medium text-[#607067] dark:text-[#96ACA0]">
              {activeLesson.subtitle}
            </p>

            {activeLesson.sections.map((sec, i) => (
              <div key={i} className="space-y-2.5">
                <h3 className="text-base font-extrabold text-[#111C17] dark:text-[#ECF2EE]">
                  {sec.heading}
                </h3>
                <p className="text-sm leading-relaxed text-[#33443B] dark:text-[#CBD5CF]">
                  {sec.body}
                </p>
                {sec.bullets && (
                  <ul className="space-y-2 pt-1">
                    {sec.bullets.map((b, j) => (
                      <li
                        key={j}
                        className="flex items-start gap-2.5 rounded-2xl bg-[#F6F8F5] p-3.5 text-xs leading-relaxed text-[#33443B] dark:bg-[#0D1511] dark:text-[#CBD5CF]"
                      >
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#147A4F] dark:text-emerald-400" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {sec.tip && (
                  <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/20 bg-amber-500/10 p-3.5 text-xs text-amber-900 dark:text-amber-200">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <span>{sec.tip}</span>
                  </div>
                )}
              </div>
            ))}

            <div className="rounded-2xl border border-emerald-600/15 bg-[#F2F9F5] p-4 dark:border-emerald-400/15 dark:bg-[#102119]">
              <p className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-[#147A4F] dark:text-emerald-300">
                Что можно сделать уже на этой неделе
              </p>
              <div className="space-y-2">
                {activeLesson.actionChecklist.map((task, k) => {
                  const key = `${activeLesson.id}-${k}`;
                  const checked = !!checkedTasks[key];
                  return (
                    <label
                      key={key}
                      className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-[#111C17] dark:text-[#ECF2EE]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setCheckedTasks((prev) => ({ ...prev, [key]: !prev[key] }))
                        }
                        className="h-4 w-4 accent-[#147A4F]"
                      />
                      <span className={checked ? 'line-through opacity-55' : ''}>{task}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quiz + Emergency Guides */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="eco-surface relative overflow-hidden rounded-[28px] p-6 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-500" />
              <h2 className="text-lg font-extrabold text-[#111C17] dark:text-[#ECF2EE]">
                Проверка знаний
              </h2>
            </div>
            {!quizFinished && (
              <span className="rounded-full bg-[#F3F5F2] px-2.5 py-0.5 font-mono text-xs font-bold text-[#54655C] dark:bg-[#19231E] dark:text-[#96ACA0]">
                {quizIndex + 1} / {QUIZ_QUESTIONS.length}
              </span>
            )}
          </div>

          {quizFinished ? (
            <div className="relative space-y-4 rounded-2xl bg-[#F2F9F5] p-6 text-center dark:bg-[#102119]">
              <div className="mx-auto w-fit animate-mascot-bounce">
                <IzhikMascotSvg size={82} mood={currentScore >= 6 ? 'cheer' : 'happy'} />
              </div>
              <div className="pointer-events-none absolute right-4 top-4 opacity-70">
                <CityStampSeal
                  size={74}
                  text={currentScore >= 6 ? 'ЗНАТОК ИЖЕВСКА • ' : 'ХОРОШИЙ СТАРТ • '}
                />
              </div>
              <p className="font-display text-3xl font-extrabold text-[#147A4F] dark:text-emerald-300">
                {currentScore} / {QUIZ_QUESTIONS.length}
              </p>
              <p className="text-sm font-bold text-[#111C17] dark:text-[#ECF2EE]">
                {currentScore >= 7
                  ? 'Отличный результат! Вы уверенно ориентируетесь в сортировке в Ижевске.'
                  : 'Хороший старт! Непонятные детали легко проверить в Определителе.'}
              </p>
              <button
                type="button"
                onClick={handleRestartQuiz}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#147A4F] px-5 py-2.5 text-xs font-bold text-white shadow-sm dark:bg-emerald-400 dark:text-[#0A0F0D]"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Пройти заново</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm font-extrabold text-[#111C17] dark:text-[#ECF2EE]">
                {currentQ.question}
              </p>
              <div className="space-y-2">
                {currentQ.options.map((opt, idx) => {
                  const answered = selectedOption !== null;
                  const isCorrect = idx === currentQ.correctIndex;
                  const isSelected = idx === selectedOption;
                  let cls =
                    'border-black/[0.07] bg-[#F7F8F5] text-[#111C17] hover:border-emerald-700/30 dark:border-white/[0.08] dark:bg-[#0D1511] dark:text-[#ECF2EE]';
                  if (answered) {
                    if (isCorrect) {
                      cls =
                        'border-emerald-500 bg-emerald-500/12 text-emerald-900 dark:border-emerald-400 dark:text-emerald-200';
                    } else if (isSelected) {
                      cls =
                        'border-rose-500 bg-rose-500/12 text-rose-900 dark:border-rose-400 dark:text-rose-200';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => handleAnswer(idx)}
                      className={`w-full cursor-pointer rounded-2xl border p-3.5 text-left text-xs font-semibold transition ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="animate-tab-enter space-y-3 rounded-2xl bg-[#F6F8F5] p-4 dark:bg-[#0D1511]">
                  <p className="text-xs leading-relaxed text-[#33443B] dark:text-[#CBD5CF]">
                    <span className="font-bold">Пояснение: </span>
                    {currentQ.explanation}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#147A4F] px-4 py-2 text-xs font-bold text-white dark:bg-emerald-400 dark:text-[#0A0F0D]"
                  >
                    <span>
                      {quizIndex + 1 < QUIZ_QUESTIONS.length ? 'Дальше' : 'Показать итог'}
                    </span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="eco-surface space-y-3 rounded-[28px] p-6 lg:col-span-6">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-rose-500" />
            <h2 className="text-lg font-extrabold text-[#111C17] dark:text-[#ECF2EE]">
              Экстренные ситуации дома
            </h2>
          </div>

          <div className="space-y-3">
            {EMERGENCY_GUIDES.map((g) => (
              <div
                key={g.id}
                className="rounded-2xl bg-[#F6F8F5] p-4 dark:bg-[#0D1511]"
              >
                <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#111C17] dark:text-[#ECF2EE]">
                  <AlertOctagon
                    className={`h-4 w-4 ${
                      g.severity === 'critical'
                        ? 'text-rose-500'
                        : g.severity === 'warning'
                          ? 'text-amber-500'
                          : 'text-sky-500'
                    }`}
                  />
                  <span>{g.title}</span>
                </h3>
                <ol className="mt-2 space-y-1 text-xs leading-relaxed text-[#44544C] dark:text-[#B4C4BC]">
                  {g.steps.map((step, i) => (
                    <li key={i}>
                      {i + 1}. {step}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Izhevsk Initiatives */}
      <div className="eco-surface rounded-[28px] p-6">
        <div className="mb-4">
          <h2 className="text-lg font-extrabold text-[#111C17] dark:text-[#ECF2EE]">
            Городские экосервисы и инициативы Ижевска
          </h2>
          <p className="text-xs text-[#607067] dark:text-[#8CA397]">
            Полезные контакты для вывоза вторсырья и участия в акциях
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {IZHEVSK_INITIATIVES.map((ini) => (
            <div
              key={ini.name}
              className="flex flex-col justify-between gap-3 rounded-2xl bg-[#F6F8F5] p-4 transition hover:bg-[#EFF4F0] dark:bg-[#0D1511] dark:hover:bg-[#131F19]"
            >
              <div>
                <h3 className="text-sm font-extrabold text-[#111C17] dark:text-[#ECF2EE]">
                  {ini.name}
                </h3>
                <p className="text-xs font-semibold text-[#147A4F] dark:text-emerald-400">
                  {ini.role}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#44544C] dark:text-[#B4C4BC]">
                  {ini.details}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] pt-2.5 text-xs dark:border-white/[0.07]">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#33443B] dark:text-[#CBD5CF]">
                  <PhoneCall className="h-3.5 w-3.5 text-[#147A4F] dark:text-emerald-400" />
                  {ini.contact}
                </span>
                {ini.url && (
                  <a
                    href={ini.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-[#147A4F] hover:underline dark:text-emerald-400"
                  >
                    <span>Сайт</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
