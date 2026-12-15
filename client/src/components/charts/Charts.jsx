import { useId } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CHART_PALETTE } from '../../utils/constants';

export function ChartTooltip({ active, payload, label, formatter }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="min-w-[140px] rounded-xl border border-line bg-elevated px-3 py-2.5 shadow-lift">
      {label !== undefined && <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>}
      <div className="space-y-1">
        {payload.map((item) => (
          <div key={`${item.dataKey}-${item.name}`} className="flex items-center gap-2 text-xs">
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: item.color || item.fill }} />
            <span className="text-muted">{item.name}</span>
            <span className="ml-auto pl-3 font-semibold text-ink">
              {formatter ? formatter(item.value, item) : item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const axisProps = {
  tick: { fill: 'var(--muted)', fontSize: 11 },
  axisLine: false,
  tickLine: false,
};

export function TrendArea({ data = [], xKey = 'label', series = [], height = 260, valueFormatter, referenceLine, yWidth = 40 }) {
  const uid = useId().replace(/[:]/g, '');
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            {series.map((s, index) => (
              <linearGradient key={s.key} id={`${uid}-${index}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={s.color} stopOpacity={0.32} />
                <stop offset="95%" stopColor={s.color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 6" stroke="var(--line)" vertical={false} />
          <XAxis dataKey={xKey} {...axisProps} minTickGap={18} />
          <YAxis {...axisProps} width={yWidth} tickFormatter={valueFormatter} />
          <Tooltip content={<ChartTooltip formatter={valueFormatter} />} cursor={{ stroke: 'var(--line)' }} />
          {referenceLine && (
            <ReferenceLine
              y={referenceLine.value}
              stroke={referenceLine.color || '#3de1b0'}
              strokeDasharray="4 4"
              label={{ value: referenceLine.label, fill: 'var(--muted)', fontSize: 10, position: 'insideTopRight' }}
            />
          )}
          {series.map((s, index) => (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.name || s.key}
              stroke={s.color}
              strokeWidth={2}
              fill={`url(#${uid}-${index})`}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0 }}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BarsChart({ data = [], xKey = 'label', series = [], height = 260, valueFormatter, stacked = false, yWidth = 40 }) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={4}>
          <CartesianGrid strokeDasharray="3 6" stroke="var(--line)" vertical={false} />
          <XAxis dataKey={xKey} {...axisProps} minTickGap={14} />
          <YAxis {...axisProps} width={yWidth} tickFormatter={valueFormatter} />
          <Tooltip content={<ChartTooltip formatter={valueFormatter} />} cursor={{ fill: 'rgba(128,145,135,0.06)' }} />
          {series.map((s) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.name || s.key}
              fill={s.color}
              radius={[6, 6, 0, 0]}
              maxBarSize={34}
              stackId={stacked ? 'stack' : undefined}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DonutChart({
  data = [],
  height = 230,
  colors = CHART_PALETTE,
  innerRadius = 62,
  outerRadius = 88,
  centerLabel,
  centerValue,
  valueFormatter,
  showLegend = true,
}) {
  const total = data.reduce((sum, item) => sum + (Number(item.value) || 0), 0);
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative shrink-0" style={{ width: height, height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={innerRadius}
              outerRadius={outerRadius}
              paddingAngle={3}
              stroke="none"
              startAngle={90}
              endAngle={-270}
            >
              {data.map((entry, index) => (
                <Cell key={entry.name} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip formatter={valueFormatter} />} />
          </PieChart>
        </ResponsiveContainer>
        {(centerValue !== undefined || centerLabel) && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-xl font-bold text-ink">{centerValue}</span>
            {centerLabel && <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-muted">{centerLabel}</span>}
          </div>
        )}
      </div>
      {showLegend && (
        <ul className="w-full space-y-2.5">
          {data.map((entry, index) => (
            <li key={entry.name} className="flex items-center gap-2.5 text-sm">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />
              <span className="capitalize text-muted">{entry.name}</span>
              <span className="ml-auto font-semibold text-ink">
                {valueFormatter ? valueFormatter(entry.value) : entry.value}
                {total > 0 && <span className="ml-1.5 text-xs font-normal text-muted">{Math.round((entry.value / total) * 100)}%</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function MultiLineChart({ data = [], xKey = 'label', series = [], height = 260, valueFormatter, yWidth = 40 }) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 6" stroke="var(--line)" vertical={false} />
          <XAxis dataKey={xKey} {...axisProps} minTickGap={18} />
          <YAxis {...axisProps} width={yWidth} tickFormatter={valueFormatter} />
          <Tooltip content={<ChartTooltip formatter={valueFormatter} />} cursor={{ stroke: 'var(--line)' }} />
          {series.map((s) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.name || s.key}
              stroke={s.color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0 }}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
