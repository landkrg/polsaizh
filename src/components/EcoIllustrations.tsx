import React from 'react';
import type { FractionId } from '../types/eco';

/**
 * Modern soft-gradient circular seal for subtle decorative accents
 */
export const CityStampSeal: React.FC<{
  text?: string;
  size?: number;
  className?: string;
}> = ({
  text = 'ЭКОИЖЕВСК • ЧИСТЫЙ ГОРОД • УДМУРТИЯ • ',
  size = 92,
  className = '',
}) => (
  <div
    className={`relative inline-flex items-center justify-center select-none ${className}`}
    style={{ width: size, height: size }}
    aria-hidden="true"
  >
    <svg
      viewBox="0 0 120 120"
      className="h-full w-full animate-spin-slow text-emerald-700/60 dark:text-emerald-300/50"
    >
      <defs>
        <path
          id="eco-seal-circle"
          d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
        />
      </defs>
      <circle
        cx="60"
        cy="60"
        r="54"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="3 4"
        opacity="0.5"
      />
      <text
        fill="currentColor"
        fontSize="8.4"
        fontWeight="700"
        letterSpacing="1.8"
        fontFamily="JetBrains Mono, monospace"
      >
        <textPath href="#eco-seal-circle">{text}</textPath>
      </text>
    </svg>
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="h-4 w-4 rounded-full bg-emerald-500/20 p-1">
        <div className="h-full w-full rounded-full bg-emerald-600 dark:bg-emerald-400" />
      </div>
    </div>
  </div>
);

/**
 * Modern soft-gradient mascot "Ижик" — minimal lineless editorial illustration
 */
export const IzhikMascotSvg: React.FC<{
  mood?: 'idle' | 'happy' | 'cheer' | 'thinking';
  size?: number;
  className?: string;
}> = ({ mood = 'idle', size = 84, className = '' }) => {
  const isCheering = mood === 'cheer' || mood === 'happy';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Ижик — маскот ЭкоИжевска"
    >
      <defs>
        <linearGradient id="izhik-fur" x1="25" y1="20" x2="95" y2="105" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F59E56" />
          <stop offset="100%" stopColor="#D96B27" />
        </linearGradient>
        <linearGradient id="izhik-tail" x1="75" y1="22" x2="108" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBBF77" />
          <stop offset="100%" stopColor="#D86826" />
        </linearGradient>
        <linearGradient id="izhik-scarf" x1="36" y1="60" x2="78" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="56" cy="109" rx="26" ry="5" fill="#111C17" fillOpacity="0.1" />

      {/* Fluffy animated tail */}
      <g className="animate-tail-wag">
        <path
          d="M74 88C101 87 113 60 105 35C99 18 81 18 76 33C72 44 79 54 72 66C68 74 65 84 74 88Z"
          fill="url(#izhik-tail)"
        />
        <path
          d="M94 35C99 46 97 62 86 73"
          stroke="#FFF7EA"
          strokeOpacity="0.55"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>

      {/* Body */}
      <ellipse cx="55" cy="82" rx="22" ry="23" fill="url(#izhik-fur)" />
      <ellipse cx="52" cy="85" rx="13" ry="16" fill="#FFF7EA" />

      {/* Ears */}
      <path d="M37 35L32 16L48 28Z" fill="#DF722D" />
      <path d="M65 28L79 15L75 35Z" fill="#DF722D" />
      <path d="M38 31L35 21L44 27Z" fill="#FDE4C8" />
      <path d="M67 27L76 20L73 31Z" fill="#FDE4C8" />

      {/* Head */}
      <circle cx="55" cy="46" r="21" fill="url(#izhik-fur)" />
      <ellipse cx="55" cy="52" rx="15" ry="11" fill="#FFF7EA" fillOpacity="0.4" />

      {/* Warm cheeks */}
      <circle cx="41" cy="50" r="4.5" fill="#FB7185" fillOpacity="0.28" />
      <circle cx="69" cy="50" r="4.5" fill="#FB7185" fillOpacity="0.28" />

      {/* Eyes */}
      <g className="animate-blink">
        {isCheering ? (
          <>
            <path
              d="M42 43C44 39.5 48 39.5 50 43"
              stroke="#1E2923"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="M60 43C62 39.5 66 39.5 68 43"
              stroke="#1E2923"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle cx="46" cy="43" r="3.2" fill="#1E2923" />
            <circle cx="64" cy="43" r="3.2" fill="#1E2923" />
            <circle cx="47.1" cy="41.8" r="1.1" fill="#FFFFFF" />
            <circle cx="65.1" cy="41.8" r="1.1" fill="#FFFFFF" />
          </>
        )}
      </g>

      {/* Nose & gentle smile */}
      <ellipse cx="55" cy="49" rx="2.7" ry="2" fill="#1E2923" />
      <path
        d={
          mood === 'thinking'
            ? 'M51 54.5H59'
            : 'M50 53.5C52.5 56.5 57.5 56.5 60 53.5'
        }
        stroke="#1E2923"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Sleek emerald scarf */}
      <path
        d="M36 62C46 67 64 67 74 62L71 70C61 74 47 74 39 70Z"
        fill="url(#izhik-scarf)"
      />
      <path d="M64 67L74 82L66 84L59 70Z" fill="#0F766E" />

      {/* Leaf held in paw */}
      <g className={isCheering ? 'animate-float-slow' : ''}>
        <ellipse cx="34" cy={isCheering ? '65' : '74'} rx="5.5" ry="4" fill="#E8843C" />
        <path
          d={
            isCheering
              ? 'M22 55C22 45 32 41 35 49C37 57 26 61 22 55Z'
              : 'M22 65C22 55 32 51 35 59C37 67 26 71 22 65Z'
          }
          fill="#22C55E"
        />
        <path
          d={isCheering ? 'M27 54L33 62' : 'M27 64L33 72'}
          stroke="#14532D"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>

      {/* Right paw & feet */}
      <ellipse cx="69" cy={isCheering ? '65' : '78'} rx="5.5" ry="4" fill="#E8843C" />
      <ellipse cx="44" cy="104" rx="7.5" ry="4" fill="#D96B27" />
      <ellipse cx="64" cy="104" rx="7.5" ry="4" fill="#D96B27" />
    </svg>
  );
};

/**
 * Refined minimal Izhevsk Skyline silhouette for footer
 */
export const IzhevskSkylineSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 640 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="540" cy="30" r="16" fill="#FBBF24" fillOpacity="0.35" />
    <path
      d="M0 72C90 54 185 58 280 70C380 82 510 58 640 68V100H0V72Z"
      fill="currentColor"
      fillOpacity="0.06"
    />
    {/* Pines */}
    <path d="M36 72L48 38L60 72H36Z" fill="#10B981" fillOpacity="0.45" />
    <path d="M56 72L66 46L76 72H56Z" fill="#059669" fillOpacity="0.4" />
    {/* Arsenal silhouette */}
    <rect x="115" y="48" width="90" height="24" rx="2" fill="currentColor" fillOpacity="0.14" />
    <path d="M142 48C142 36 178 36 178 48H142Z" fill="#10B981" fillOpacity="0.4" />
    {/* Monument twin skis */}
    <path d="M294 72L299 16L305 16L308 72H294Z" fill="currentColor" fillOpacity="0.24" />
    <path d="M312 72L315 16L321 16L326 72H312Z" fill="currentColor" fillOpacity="0.24" />
    {/* Ferris wheel */}
    <circle cx="422" cy="46" r="18" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" strokeDasharray="3 3" />
    <path d="M412 72L422 46L432 72" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
    {/* Pond shimmer waves */}
    <g className="animate-wave-slide">
      <path
        d="M0 84C40 80 80 88 120 84C160 80 200 88 240 84C280 80 320 88 360 84C400 80 440 88 480 84C520 80 560 88 600 84C620 82 640 84 650 84"
        stroke="#0EA5E9"
        strokeOpacity="0.38"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  </svg>
);

/**
 * Sleek lineless fraction illustrations with soft tinted backdrops
 */
export const FractionIllustration: React.FC<{ fractionId: FractionId; size?: number }> = ({
  fractionId,
  size = 40,
}) => {
  switch (fractionId) {
    case 'plastic':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <rect x="17" y="6" width="14" height="5" rx="2" fill="#EA580C" />
          <path d="M18 11L14 18V40C14 41.7 15.3 43 17 43H31C32.7 43 34 41.7 34 40V18L30 11H18Z" fill="#FDBA74" />
          <rect x="14" y="23" width="20" height="10" fill="#F97316" />
          <text x="24" y="30.5" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">1</text>
        </svg>
      );
    case 'paper':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <rect x="9" y="14" width="30" height="25" rx="4" fill="#93C5FD" />
          <rect x="12" y="9" width="24" height="6" rx="2" fill="#3B82F6" />
          <path d="M15 22H33M15 28H27" stroke="#EFF6FF" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'glass':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path d="M20 7H28V14L33 21V40C33 41.7 31.7 43 30 43H18C16.3 43 15 41.7 15 40V21L20 14V7Z" fill="#86EFAC" />
          <rect x="19" y="6" width="10" height="3.5" rx="1.5" fill="#16A34A" />
          <path d="M19 26H29M19 32H25" stroke="#15803D" strokeOpacity="0.55" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'metal':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <rect x="14" y="9" width="20" height="31" rx="5" fill="#FCA5A5" />
          <rect x="14" y="15" width="20" height="18" fill="#EF4444" fillOpacity="0.85" />
          <path d="M20 20L27 24L20 28" stroke="#FFF1F2" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'batteries':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <rect x="19" y="7" width="10" height="4" rx="1.5" fill="#D97706" />
          <rect x="15" y="11" width="18" height="30" rx="4" fill="#F59E0B" />
          <path d="M25 18L20 27H25L23 35L29 25H24L25 18Z" fill="#FFFBEB" />
        </svg>
      );
    case 'caps':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="14" fill="#FACC15" />
          <circle cx="24" cy="24" r="8.5" fill="#EAB308" />
          <circle cx="24" cy="24" r="4" fill="#FEF08A" />
        </svg>
      );
    case 'tetrapak':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path d="M14 16L24 8L34 16V40C34 41.1 33.1 42 32 42H16C14.9 42 14 41.1 14 40V16Z" fill="#5EEAD4" />
          <path d="M14 19H34" stroke="#0F766E" strokeOpacity="0.45" strokeWidth="2" />
          <rect x="19" y="25" width="10" height="8" rx="2" fill="#0D9488" />
        </svg>
      );
    case 'clothes':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <path d="M15 11L8 18L13 23L17 20V39H31V20L35 23L40 18L33 11L28 13C26 15.2 22 15.2 20 13L15 11Z" fill="#F472B6" />
        </svg>
      );
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="15" fill="#A7F3D0" />
          <path d="M18 22L24 15L30 22M31 28L24 34L17 28" stroke="#047857" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
};

/**
 * Atmospheric layered Udmurt nature diorama reacting to calculator kg
 */
export const EcoImpactDiorama: React.FC<{
  totalKg: number;
  treesSaved: number;
  waterLiters: number;
}> = ({ totalKg, treesSaved, waterLiters }) => {
  const treeCount = Math.min(8, Math.max(2, Math.round(totalKg / 6) + 2));
  const treeScale = Math.min(1.22, 0.85 + treesSaved * 7);
  const waterLevel = Math.min(1, Math.max(0.3, waterLiters / 900));

  return (
    <div className="relative overflow-hidden rounded-2xl border border-emerald-900/10 bg-gradient-to-b from-[#E6F4EE] via-[#EFF6F3] to-[#D8EEF8] p-3.5 dark:border-white/10 dark:from-[#0E2019] dark:via-[#11241E] dark:to-[#0C1D27]">
      <svg viewBox="0 0 420 120" className="h-28 w-full" aria-label="Живая панорама природы Удмуртии">
        <defs>
          <radialGradient id="sun-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="pond-grad" x1="0" y1="80" x2="0" y2="125" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0.88" />
          </linearGradient>
        </defs>

        {/* Warm Sun Glow */}
        <circle cx="358" cy="30" r={26 + Math.min(10, totalKg * 0.18)} fill="url(#sun-glow)" />
        <circle cx="358" cy="30" r={11 + Math.min(4, totalKg * 0.08)} fill="#FBBF24" />

        {/* Distant Misty Hills */}
        <path
          d="M0 78C75 56 160 62 245 76C325 89 375 64 420 74V120H0V78Z"
          fill="#BCE2CF"
          className="dark:fill-[#17362A]"
        />
        <path
          d="M0 88C85 72 180 78 260 88C340 97 380 79 420 86V120H0V88Z"
          fill="#8FD0B0"
          className="dark:fill-[#1F4B39]"
        />

        {/* Dynamic Pine Trees */}
        {Array.from({ length: treeCount }).map((_, idx) => {
          const x = 28 + idx * 46;
          const h = 32 + (idx % 2) * 9;
          return (
            <g
              key={idx}
              style={{
                transform: `translate(${x}px, 88px) scale(${treeScale})`,
                transformOrigin: '0px 0px',
                transition: 'transform 300ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <rect x="-2" y="-7" width="4" height="8" rx="1" fill="#785A4A" />
              <path
                d={`M-12 -7L0 ${-h}L12 -7H-12Z`}
                fill={idx % 2 === 0 ? '#157A4F' : '#1D9461'}
              />
              <path
                d={`M-8 ${-h * 0.52}L0 ${-h - 7}L8 ${-h * 0.52}H-8Z`}
                fill="#28B478"
              />
            </g>
          );
        })}

        {/* Pond water */}
        <g className="animate-wave-slide">
          <path
            d={`M-20 ${106 - waterLevel * 12} Q 60 ${99 - waterLevel * 12}, 140 ${106 - waterLevel * 12} T 300 ${106 - waterLevel * 12} T 460 ${106 - waterLevel * 12} L 460 124 L -20 124 Z`}
            fill="url(#pond-grad)"
          />
          <path
            d="M20 107 Q 50 104, 80 107 M185 110 Q 220 107, 255 110 M325 106 Q 355 103, 385 106"
            stroke="#FFFFFF"
            strokeOpacity="0.6"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>

        {/* Gulls */}
        {totalKg >= 6 && (
          <path
            d="M210 34C214 30 218 30 221 34C224 30 228 30 232 34"
            stroke="#1E3A2F"
            strokeOpacity="0.65"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="animate-float-slow dark:stroke-emerald-200"
          />
        )}
        {totalKg >= 16 && (
          <path
            d="M265 24C268 20 272 20 274 24C276 20 280 20 283 24"
            stroke="#1E3A2F"
            strokeOpacity="0.65"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="animate-float-slow dark:stroke-emerald-200"
          />
        )}
      </svg>

      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] font-semibold text-[#334B3F] dark:text-[#CBE3D6]">
        <span>Вклад для природы Удмуртии</span>
        <span className="whitespace-nowrap font-mono font-bold text-emerald-700 dark:text-emerald-300">
          +{treeCount} сосен · {Math.round(waterLiters)} л воды
        </span>
      </div>
    </div>
  );
};
