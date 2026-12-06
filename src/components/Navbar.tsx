import React from 'react';
import {
  BookOpen,
  Calculator,
  MapPin,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import { IzhikMascotSvg } from './EcoIllustrations';

export type AppTab = 'map' | 'identifier' | 'academy' | 'tools';

interface NavbarProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'map', label: 'Карта Ижевска', shortLabel: 'Карта', icon: MapPin },
  { id: 'identifier', label: 'Определитель', shortLabel: 'Поиск', icon: Search },
  { id: 'academy', label: 'Обучение', shortLabel: 'Уроки', icon: BookOpen },
  { id: 'tools', label: 'Калькулятор и дневник', shortLabel: 'Дневник', icon: Calculator },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onChangeTab,
  theme,
  onToggleTheme,
}) => {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-[#F5F6F2]/88 backdrop-blur-xl transition-colors dark:border-white/[0.07] dark:bg-[#0A0F0D]/88">
        <div className="mx-auto flex max-w-[1460px] items-center justify-between gap-3 px-3.5 py-2.5 sm:px-6 sm:py-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onChangeTab('map')}
            className="group flex cursor-pointer items-center gap-2.5 text-left sm:gap-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-500/12 ring-1 ring-emerald-700/15 transition-transform duration-300 group-hover:scale-105 sm:h-10 sm:w-10 dark:bg-emerald-400/12 dark:ring-emerald-400/20">
              <IzhikMascotSvg size={32} mood="happy" />
            </div>
            <div>
              <span className="font-display block text-base font-bold tracking-tight text-[#111C17] dark:text-[#ECF2EE] sm:text-lg">
                ЭкоИжевск
              </span>
              <p className="text-[11px] font-medium text-[#607067] dark:text-[#8CA397]">
                Городской атлас переработки
              </p>
            </div>
          </button>

          {/* Desktop Segmented Navigation */}
          <nav className="hidden items-center gap-1 rounded-2xl bg-black/[0.045] p-1 dark:bg-white/[0.05] lg:flex">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all duration-200 ${
                    active
                      ? 'bg-white text-[#111C17] shadow-[0_1px_3px_rgba(17,28,23,0.08),0_4px_12px_rgba(17,28,23,0.05)] dark:bg-[#192620] dark:text-emerald-300 dark:shadow-none'
                      : 'text-[#54655C] hover:text-[#111C17] dark:text-[#96ACA0] dark:hover:text-white'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? 'text-emerald-700 dark:text-emerald-300' : ''}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Theme Switcher */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
            className="flex h-9 cursor-pointer items-center gap-2 rounded-2xl border border-black/[0.08] bg-white px-3 text-xs font-bold text-[#111C17] shadow-xs transition hover:border-emerald-700/30 hover:bg-[#FAFBF9] sm:h-10 sm:px-3.5 dark:border-white/[0.08] dark:bg-[#121A16] dark:text-[#ECF2EE] dark:hover:border-emerald-400/30"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" />
                <span className="hidden sm:inline">Светлая</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-emerald-700" />
                <span className="hidden sm:inline">Тёмная</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="Мобильная навигация"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-black/[0.08] bg-[#F5F6F2]/92 px-2 pb-[max(0.4rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0A0F0D]/92 lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onChangeTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold transition ${
                  active
                    ? 'bg-emerald-500/14 text-[#147A4F] dark:bg-emerald-400/15 dark:text-emerald-300'
                    : 'text-[#607067] active:bg-black/[0.04] dark:text-[#8CA397]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
