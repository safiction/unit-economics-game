import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts'

import { curve, SERIES_COLORS, seriesOf } from '../data/world'

type Props = {
  anchor: string
  kind: string
  by: string
  title: string
  subtitle?: string
  caption?: string
  height?: number
}

export function toPercent(value: number) {
  return `${Math.round(value * 100)}%`
}

export default function RetentionChart({
  anchor,
  kind,
  by,
  title,
  subtitle,
  caption,
  height = 340,
}: Props) {
  const data = curve(anchor, kind, by)
  const series = seriesOf(data)
  const compact = height < 260

  return (
    <figure className="rounded-lg border border-slate-200 bg-white p-5">
      <figcaption className="text-sm font-semibold text-slate-900">
        {title}
      </figcaption>
      {subtitle ? (
        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
      ) : null}

      <div className="mt-4">
        <ResponsiveContainer width="100%" height={height}>
          <LineChart
            data={data}
            margin={{ top: 8, right: 12, bottom: compact ? 4 : 24, left: 0 }}
          >
            <CartesianGrid stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fontSize: 12, fill: '#64748b' }}
              tickLine={false}
              axisLine={{ stroke: '#cbd5e1' }}
              label={
                compact
                  ? undefined
                  : {
                      value: 'Дней от точки отсчета',
                      position: 'insideBottom',
                      offset: -14,
                      fill: '#64748b',
                      fontSize: 12,
                    }
              }
            />
            <YAxis
              domain={[0, 1]}
              tickFormatter={toPercent}
              tick={{ fontSize: 12, fill: '#64748b' }}
              tickLine={false}
              axisLine={false}
              width={44}
            />
            {series.length > 1 ? (
              <Legend verticalAlign="top" align="left" height={32} />
            ) : null}
            {series.map((name, index) => (
              <Line
                key={name}
                type="monotone"
                dataKey={name}
                stroke={SERIES_COLORS[index % SERIES_COLORS.length]}
                strokeWidth={2}
                dot={{ r: compact ? 3 : 4, strokeWidth: 2 }}
                activeDot={{ r: 6 }}
                connectNulls={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {caption ? (
        <p className="mt-3 text-sm text-slate-600">{caption}</p>
      ) : null}
    </figure>
  )
}
