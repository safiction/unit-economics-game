import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts'

import { brackets, SERIES_COLORS } from '../data/world'
import { toPercent } from './RetentionChart'

type Props = {
  title: string
  subtitle?: string
  height?: number
}

// Ось X непересекающиеся окна, поэтому рисуем столбики
export default function BracketChart({ title, subtitle, height = 220 }: Props) {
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
          <BarChart
            data={brackets}
            margin={{ top: 8, right: 12, bottom: 4, left: 0 }}
            barCategoryGap="24%"
          >
            <CartesianGrid stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="bracket"
              tick={{ fontSize: 11, fill: '#64748b' }}
              tickLine={false}
              axisLine={{ stroke: '#cbd5e1' }}
            />
            <YAxis
              domain={[0, 1]}
              tickFormatter={toPercent}
              tick={{ fontSize: 12, fill: '#64748b' }}
              tickLine={false}
              axisLine={false}
              width={44}
            />
            <Bar
              dataKey="rate"
              fill={SERIES_COLORS[0]}
              radius={[4, 4, 0, 0]}
              maxBarSize={48}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  )
}
