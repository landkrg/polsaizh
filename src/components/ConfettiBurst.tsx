import React from 'react';

const COLORS = ['#155E3D', '#D9482B', '#E5A91A', '#1D6FA5', '#34D399', '#FB923C'];

export const ConfettiBurst: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-16 z-[1300] flex justify-center overflow-hidden"
      aria-hidden="true"
    >
      <div className="relative h-32 w-80">
        {Array.from({ length: 18 }).map((_, i) => {
          const left = `${(i * 5.6) % 96}%`;
          const delay = `${(i % 5) * 65}ms`;
          const color = COLORS[i % COLORS.length];
          const isCircle = i % 3 === 0;
          return (
            <span
              key={i}
              style={{
                left,
                animationDelay: delay,
                backgroundColor: color,
              }}
              className={`animate-confetti absolute top-0 block ${
                isCircle ? 'h-2.5 w-2.5 rounded-full' : 'h-3 w-2 rounded-xs'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};
