'use client';

import { useMemo } from 'react';

export default function RadialControl({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  const angle = useMemo(() => {
    const pct = (value - min) / (max - min);
    return pct * 270 - 135;
  }, [value, min, max]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--ink-muted)]">
        {label}
      </div>
      <div className="relative h-24 w-24">
        <div className="absolute inset-0 rounded-full border border-[color:var(--panel-border)] bg-[color:var(--bg-soft)]" />
        <div
          className="absolute left-1/2 top-1/2 h-10 w-1 -translate-x-1/2 -translate-y-full rounded-full bg-[color:var(--accent)]"
          style={{ transform: `translate(-50%, -100%) rotate(${angle}deg)` }}
        />
        <div className="absolute inset-3 rounded-full border border-[color:var(--panel-border)] bg-white" />
        <input
          type="range"
          className="absolute inset-0 opacity-0 cursor-pointer"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={event => onChange(Number(event.target.value))}
        />
      </div>
      <div className="text-sm font-semibold">{value}</div>
    </div>
  );
}
