import React from 'react';

export const CHART_COLORS = {
  emerald: '#00C897',
  mint: '#A5F3D0',
  forest: '#123B2C',
  gold: '#D6B779',
  muted: '#89958F',
  grid: 'rgba(0, 200, 151, 0.12)',
  ink: '#F2F5F1',
};

export function EmeraldTooltip({ active, payload, label, unit = '', valueFormatter }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-xl bg-obsidian/95 border border-emerald/35 px-3.5 py-2.5 shadow-card text-xs">
      {label !== undefined && label !== '' && (
        <p className="font-semibold text-ink mb-1.5">{label}</p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5 text-ink-muted">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color || CHART_COLORS.emerald }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-gold tabular-nums">
              {valueFormatter ? valueFormatter(entry.value) : `${entry.value}${unit}`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
