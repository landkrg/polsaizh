import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ConfettiBurst } from './components/ConfettiBurst';
import { EcoAcademyView } from './components/EcoAcademyView';
import { IzhevskSkylineSvg } from './components/EcoIllustrations';
import { EcoToolsView } from './components/EcoToolsView';
import { MapExplorerView } from './components/MapExplorerView';
import { Navbar, type AppTab } from './components/Navbar';
import { WasteIdentifierView } from './components/WasteIdentifierView';
import pointsPayloadJson from './data/izhevskPoints.json';
import type {
  EcoLogEntry,
  FractionId,
  IzhevskPointsPayload,
  RecyclingPoint,
} from './types/eco';

const rawPayload = pointsPayloadJson as IzhevskPointsPayload;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(() => {
    try {
      const p = new URLSearchParams(window.location.search).get('tab');
      if (p === 'map' || p === 'identifier' || p === 'academy' || p === 'tools') {
        return p;
      }
    } catch {}
    return 'map';
  });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const qTheme = new URLSearchParams(window.location.search).get('theme');
      if (qTheme === 'dark' || qTheme === 'light') return qTheme;
      const saved = localStorage.getItem('eco-izhevsk-theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [favorites, setFavorites] = useState<string[]>(() =>
    readStorage('eco-izhevsk-favorites', [])
  );
  const [userPoints, setUserPoints] = useState<RecyclingPoint[]>(() =>
    readStorage('eco-izhevsk-user-points', [])
  );
  const [completedLessons, setCompletedLessons] = useState<string[]>(() =>
    readStorage('eco-izhevsk-lessons', [])
  );
  const [bestQuizScore, setBestQuizScore] = useState<number>(() =>
    readStorage('eco-izhevsk-quiz-best', 0)
  );
  const [completedHabitsToday, setCompletedHabitsToday] = useState<string[]>(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    const saved = readStorage<{ date: string; ids: string[] }>('eco-izhevsk-habits', {
      date: todayKey,
      ids: [],
    });
    return saved.date === todayKey ? saved.ids : [];
  });
  const [logs, setLogs] = useState<EcoLogEntry[]>(() =>
    readStorage('eco-izhevsk-logs', [])
  );

  const [activeFractionFilter, setActiveFractionFilter] = useState<FractionId | 'all'>('all');
  const [toast, setToast] = useState<string | null>(null);
  const [confettiKey, setConfettiKey] = useState(0);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('eco-izhevsk-theme', theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('eco-izhevsk-favorites', JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem('eco-izhevsk-user-points', JSON.stringify(userPoints));
    } catch {}
  }, [userPoints]);

  useEffect(() => {
    try {
      localStorage.setItem('eco-izhevsk-lessons', JSON.stringify(completedLessons));
    } catch {}
  }, [completedLessons]);

  useEffect(() => {
    try {
      localStorage.setItem('eco-izhevsk-quiz-best', JSON.stringify(bestQuizScore));
    } catch {}
  }, [bestQuizScore]);

  useEffect(() => {
    try {
      const todayKey = new Date().toISOString().slice(0, 10);
      localStorage.setItem(
        'eco-izhevsk-habits',
        JSON.stringify({ date: todayKey, ids: completedHabitsToday })
      );
    } catch {}
  }, [completedHabitsToday]);

  useEffect(() => {
    try {
      localStorage.setItem('eco-izhevsk-logs', JSON.stringify(logs));
    } catch {}
  }, [logs]);

  const triggerCelebrate = () => {
    setConfettiKey((k) => k + 1);
    window.setTimeout(() => setConfettiKey(0), 1100);
  };

  const showToast = (msg: string, celebrate = false) => {
    setToast(msg);
    if (celebrate) triggerCelebrate();
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const allPoints = useMemo(
    () => [...userPoints, ...rawPayload.points],
    [userPoints]
  );

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleShowFractionOnMap = (fractionId: FractionId) => {
    setActiveFractionFilter(fractionId);
    setActiveTab('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickLogDropoff = (point: RecyclingPoint) => {
    const firstFraction = point.fractions[0] ?? 'plastic';
    const entry: EcoLogEntry = {
      id: `log-${Date.now()}`,
      date: new Date().toLocaleDateString('ru-RU'),
      fractionId: firstFraction,
      weightKg: 2,
      pointTitle: point.title,
    };
    setLogs((prev) => [entry, ...prev]);
    showToast(`Записано в дневник: ${point.title}`, true);
  };

  return (
    <div className="min-h-screen bg-[#F5F6F2] text-[#111C17] transition-colors dark:bg-[#0A0F0D] dark:text-[#ECF2EE]">
      <ConfettiBurst active={confettiKey > 0} key={confettiKey} />

      <Navbar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />

      <main key={activeTab} className="animate-tab-enter mx-auto max-w-[1460px] px-3 py-3.5 sm:px-6 sm:py-5">
        {activeTab === 'map' && (
          <MapExplorerView
            points={allPoints}
            theme={theme}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            activeFractionFilter={activeFractionFilter}
            onChangeFractionFilter={setActiveFractionFilter}
            onAddPoint={(pt) => {
              setUserPoints((prev) => [pt, ...prev]);
              showToast(`Точка «${pt.title}» добавлена на карту Ижевска`, true);
            }}
            onQuickLogDropoff={handleQuickLogDropoff}
            updatedAt={rawPayload.updatedAt}
          />
        )}

        {activeTab === 'identifier' && (
          <WasteIdentifierView
            onShowFractionOnMap={handleShowFractionOnMap}
            onCelebrate={triggerCelebrate}
          />
        )}

        {activeTab === 'academy' && (
          <EcoAcademyView
            completedLessons={completedLessons}
            onToggleLessonComplete={(lessonId) => {
              const adding = !completedLessons.includes(lessonId);
              setCompletedLessons((prev) =>
                prev.includes(lessonId)
                  ? prev.filter((id) => id !== lessonId)
                  : [...prev, lessonId]
              );
              if (adding) showToast('Урок отмечен как изученный', true);
            }}
            bestQuizScore={bestQuizScore}
            onSaveQuizScore={(score) => {
              setBestQuizScore((prev) => Math.max(prev, score));
              if (score >= 6) triggerCelebrate();
            }}
          />
        )}

        {activeTab === 'tools' && (
          <EcoToolsView
            completedHabitsToday={completedHabitsToday}
            onToggleHabit={(habitId) => {
              const adding = !completedHabitsToday.includes(habitId);
              setCompletedHabitsToday((prev) =>
                prev.includes(habitId)
                  ? prev.filter((id) => id !== habitId)
                  : [...prev, habitId]
              );
              if (adding && completedHabitsToday.length + 1 >= 4) {
                triggerCelebrate();
              }
            }}
            logs={logs}
            onAddLog={(entry) => {
              setLogs((prev) => [
                {
                  id: `log-${Date.now()}`,
                  date: new Date().toLocaleDateString('ru-RU'),
                  ...entry,
                },
                ...prev,
              ]);
              showToast('Сдача сохранена в дневник', true);
            }}
            onRemoveLog={(id) =>
              setLogs((prev) => prev.filter((item) => item.id !== id))
            }
            onOpenEcodomsOnMap={() => {
              setActiveFractionFilter('all');
              setActiveTab('map');
            }}
            completedLessonsCount={completedLessons.length}
            bestQuizScore={bestQuizScore}
          />
        )}
      </main>

      <footer className="mt-8 border-t border-black/[0.06] bg-white/50 pb-20 dark:border-white/[0.06] dark:bg-[#0D1411] lg:mt-12 lg:pb-0">
        <div className="mx-auto grid max-w-[1460px] grid-cols-1 items-center gap-4 px-4 py-6 sm:px-6 lg:grid-cols-12">
          <div className="space-y-1 lg:col-span-6">
            <p className="font-display text-sm font-bold text-[#111C17] dark:text-[#ECF2EE]">
              ЭкоИжевск — карта пунктов приёма вторсырья
            </p>
            <p className="text-xs text-[#607067] dark:text-[#8CA397]">
              Данные: kudasdat.ru (Recyclemap), «Экодома Удмуртии» и OpenStreetMap · Фото: Wikimedia Commons (CC BY-SA).
            </p>
          </div>
          <div className="lg:col-span-6">
            <IzhevskSkylineSvg className="h-16 w-full text-[#111C17] dark:text-[#9DB2A8]" />
          </div>
        </div>
      </footer>

      {toast && (
        <div className="animate-tab-enter fixed bottom-20 right-3 left-3 z-[1100] flex items-center gap-2.5 rounded-2xl border border-emerald-500/25 bg-[#111C17]/95 px-4 py-3 text-xs font-bold text-white shadow-xl backdrop-blur-md sm:left-auto sm:right-5 dark:bg-[#16231D]/95 lg:bottom-5">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
