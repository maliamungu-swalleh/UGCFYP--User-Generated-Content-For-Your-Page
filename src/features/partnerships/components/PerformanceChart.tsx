import * as React from 'react';
import { formatCompactNumber } from '@/src/features/partnerships/lib/partnershipsStore';

export interface PerformanceChartPoint {
  label: string;
  impressions: number;
  engagements: number;
  conversions: number;
  revenueUsd: number;
}

interface PerformanceChartProps {
  data: PerformanceChartPoint[];
  metric: 'impressions' | 'revenue' | 'conversions';
}

export function PerformanceChart({ data, metric }: PerformanceChartProps) {
  const values = data.map((d) =>
    metric === 'impressions' ? d.impressions : metric === 'revenue' ? d.revenueUsd : d.conversions,
  );
  const maxVal = Math.max(1, ...values);

  const width = 640;
  const height = 220;
  const padLeft = 48;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const formatTick = (v: number) => {
    if (metric === 'revenue') return `$${formatCompactNumber(v)}`;
    return formatCompactNumber(v);
  };

  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-border bg-secondary/20 text-xs text-muted-foreground">
        No performance snapshots logged yet. Log metrics to populate this chart.
      </div>
    );
  }

  const slotW = plotW / Math.max(1, data.length);
  const barW = Math.min(48, Math.max(18, slotW * 0.56));
  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  const points = data.map((d, idx) => {
    const val = values[idx];
    const cx = padLeft + slotW * idx + slotW / 2;
    const cy = padTop + plotH - (val / maxVal) * plotH;
    return { cx, cy, val, label: d.label, d };
  });

  const linePath = points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.cx.toFixed(1)} ${pt.cy.toFixed(1)}`)
    .join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full min-w-[320px] h-auto"
        role="img"
        aria-label={`Performance trend chart showing ${metric} over time`}
      >
        {/* Horizontal Gridlines */}
        {yTicks.map((t) => {
          const y = padTop + plotH - t * plotH;
          return (
            <g key={t}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="currentColor"
                className="text-border"
                strokeWidth="1"
                strokeDasharray={t === 0 ? undefined : '3 3'}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-muted-foreground font-mono text-[10px]"
              >
                {formatTick(maxVal * t)}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {points.map((pt) => {
          const barH = Math.max(2, plotH - (pt.cy - padTop));
          return (
            <g key={pt.label}>
              <rect
                x={pt.cx - barW / 2}
                y={pt.cy}
                width={barW}
                height={barH}
                rx="6"
                className={metric === 'revenue' ? 'fill-positive/25' : 'fill-primary/20'}
              />
              <rect
                x={pt.cx - barW / 2}
                y={pt.cy}
                width={barW}
                height={Math.min(4, barH)}
                rx="2"
                className={metric === 'revenue' ? 'fill-positive' : 'fill-primary'}
              />
              <text
                x={pt.cx}
                y={height - 12}
                textAnchor="middle"
                className="fill-muted-foreground text-[10px] font-medium"
              >
                {pt.label}
              </text>
            </g>
          );
        })}

        {/* Connecting Trend Line */}
        {points.length > 1 && (
          <path
            d={linePath}
            fill="none"
            className={metric === 'revenue' ? 'stroke-positive' : 'stroke-primary'}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Dots + Value Labels */}
        {points.map((pt) => (
          <g key={`dot-${pt.label}`}>
            <circle
              cx={pt.cx}
              cy={pt.cy}
              r="3.5"
              className={metric === 'revenue' ? 'fill-positive stroke-card' : 'fill-primary stroke-card'}
              strokeWidth="2"
            />
            <text
              x={pt.cx}
              y={Math.max(12, pt.cy - 8)}
              textAnchor="middle"
              className="fill-foreground font-mono text-[10px] font-semibold"
            >
              {formatTick(pt.val)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
