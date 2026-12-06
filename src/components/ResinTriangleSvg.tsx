import React from 'react';

export const ResinTriangleSvg: React.FC<{
  code: string;
  accepted?: 'yes' | 'partial' | 'no';
  size?: number;
}> = ({ code, accepted = 'yes', size = 54 }) => {
  const color =
    accepted === 'yes'
      ? '#10b981'
      : accepted === 'partial'
      ? '#f59e0b'
      : '#ef4444';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={`Маркировка ${code}`}
    >
      <path
        d="M27.5 11.5L32 5.5L36.5 11.5M32 7.5L47.5 34.5"
        stroke={color}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M52.5 38.5L55 46L47.5 47.5M53 45H19"
        stroke={color}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 47L9 40L15.5 35.5M10.5 41.5L26.5 14"
        stroke={color}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="32"
        y="37"
        textAnchor="middle"
        fill="currentColor"
        fontSize={code.length > 3 ? '10' : '14'}
        fontWeight="800"
        fontFamily="JetBrains Mono, monospace"
      >
        {code}
      </text>
    </svg>
  );
};
