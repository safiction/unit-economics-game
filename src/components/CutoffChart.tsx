import { useState } from 'react'
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts'

import { curve, cutoffs, lifetimeCutoffs, SERIES_COLORS } from '../data/world'

const LINE = SERIES_COLORS[0]
const MARK = SERIES_COLORS[3]

function toPercent(value: number) {
  return `${Math.round(value * 100)}%`
}

// Горизонт отсечения — решение аналитика
// Отсечка показывает, какая часть площади попадает в оценку.
export default function CutoffChart({ cohort }: { cohort: string }) {
  const options = cutoffs()
  const [cutoff, setCutoff] = useState(options[options.length - 1])

  const points = curve('access', 'rolling', 'cohort')
    .map((point) => {
      const day = Number(point.day)
      const rate = point[cohort]
      return {
        day,
        rate: typeof rate === 'number' ? rate : null,
        inside: typeof rate === 'number' && day <= cutoff ? rate : null,
      }
    })
    .sort((a, b) => a.day - b.day)

  const answer = lifetimeCutoffs.find(
    (item) => item.cutoff === cutoff && item.group === cohort,
  )

  return (
    <section className="mt-6 rounded-lg border border-slate-200 bg-white p-5">
      <h3 className="text-sm font-semibold">
        Retention когорты {cohort} и горизонт отсечения
      </h3>
      <p className="mt-1 text-xs text-slate-500">
        Закрашена площадь, учитываемая в оценке LT
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-sm text-slate-600">Считаем ушедшей после:</span>
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setCutoff(option)}
            aria-pressed={cutoff === option}
            className={
              cutoff === option
                ? 'rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white'
                : 'rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-slate-400'
            }
          >
            {option} дней
          </button>
        ))}
      </div>

      <div className="mt-4">
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart
            data={points}
            margin={{ top: 8, right: 16, bottom: 24, left: 0 }}
          >
            <CartesianGrid stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="day"
              type="number"
              domain={[0, 'dataMax']}
              ticks={points.map((point) => point.day)}
              tick={{ fontSize: 12, fill: '#64748b' }}
              tickLine={false}
              axisLine={{ stroke: '#cbd5e1' }}
              label={{
                value: 'Дней от выдачи доступа',
                position: 'insideBottom',
                offset: -14,
                fill: '#64748b',
                fontSize: 12,
              }}
            />
            <YAxis
              domain={[0, 1]}
              tickFormatter={toPercent}
              tick={{ fontSize: 12, fill: '#64748b' }}
              tickLine={false}
              axisLine={false}
              width={44}
            />
            <Area
              dataKey="inside"
              stroke="none"
              fill={LINE}
              fillOpacity={0.18}
              isAnimationActive={false}
              connectNulls={false}
            />
            <Line
              dataKey="rate"
              type="monotone"
              stroke={LINE}
              strokeWidth={2}
              dot={{ r: 4, strokeWidth: 2 }}
              isAnimationActive={false}
            />
            <ReferenceLine
              x={cutoff}
              stroke={MARK}
              strokeWidth={2}
              strokeDasharray="5 4"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {answer ? (
        <p className="mt-3 text-sm text-slate-600">
          LT = {' '}
          <span className="font-semibold text-slate-900 tabular-nums">
            {answer.lt_days.toFixed(1)} дня
          </span>
        </p>
      ) : null}
    </section>
  )
}
