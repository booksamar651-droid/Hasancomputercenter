import React from 'react';

interface DemoWatermarkProps {
  centerName: string;
  compact?: boolean;
}

export const DemoWatermark: React.FC<DemoWatermarkProps> = ({
  centerName,
  compact = false,
}) => {
  const label = `DEMO · ${centerName}`;
  const items = compact ? [0, 1, 2, 3] : [0, 1, 2, 3, 4, 5, 6, 7, 8];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 z-20 overflow-hidden grid ${
        compact ? 'grid-cols-2 grid-rows-2' : 'grid-cols-3 grid-rows-3'
      } place-items-center`}
    >
      {items.map((idx) => (
        <span
          key={idx}
          className={`-rotate-24 font-bold tracking-widest uppercase whitespace-nowrap text-slate-900/[0.11] dark:text-slate-100/[0.12] ${
            compact ? 'text-[10px]' : 'text-xs sm:text-sm md:text-base'
          }`}
        >
          {label}
        </span>
      ))}
    </div>
  );
};
