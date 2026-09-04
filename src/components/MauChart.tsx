import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts'

import { mau, SERIES_COLORS } from '../data/world'

export default function MauChart({ caption }: { caption?: string }) {
  return (
    <figure className="mt-6 rounded-lg border border-slate-200 bg-white p-5">
      <figcaption className="text-sm font-semibold text-slate-900">
        Активные команды по месяцам
      </figcaption>
      <p className="mt-1 text-xs text-slate-500">
        Уникальные команды, заходившие в сервис хотя бы раз за месяц
      </p>

      <div className="mt-4">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={mau}
            margin={{ top: 8, right: 8, bottom: 8, left: 0 }}
            barCategoryGap="22%"
          >
            <CartesianGrid stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 12, fill: '#64748b' }}
              tickLine={false}
              axisLine={{ stroke: '#cbd5e1' }}
            />
            <YAxis
              tick={{ fontSize: 12, fill: '#64748b' }}
              tickLine={false}
              axisLine={false}
              width={44}
            />
            <Bar
              dataKey="teams"
              fill={SERIES_COLORS[0]}
              radius={[4, 4, 0, 0]}
              maxBarSize={56}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {caption ? (
        <p className="mt-3 text-sm text-slate-600">{caption}</p>
      ) : null}
    </figure>
  )
}
