import { useState } from 'react'
import {
  Area,
  CartesianGrid,
  ComposedChart,
  LabelList,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts'

import { curve, SERIES_COLORS } from '../data/world'

const LINE = SERIES_COLORS[0]

type Point = { day: number; rate: number }

function toPercent(value: number) {
  return `${Math.round(value * 100)}%`
}

function pointsFor(cohort: string): Point[] {
  return curve('access', 'rolling', 'cohort')
    .map((point) => ({ day: Number(point.day), rate: point[cohort] }))
    .filter((point): point is Point => typeof point.rate === 'number')
    .sort((a, b) => a.day - b.day)
}

// Проценты подписаны на точках
export default function AreaMath({ cohort }: { cohort: string }) {
  const [revealed, setRevealed] = useState(false)

  const points = pointsFor(cohort)

  const segments = points.slice(0, -1).map((from, index) => {
    const to = points[index + 1]
    return {
      from,
      to,
      width: to.day - from.day,
      area: ((from.rate + to.rate) / 2) * (to.day - from.day),
    }
  })

  const total = segments.reduce((sum, segment) => sum + segment.area, 0)

  return (
    <section className="mt-6 rounded-lg border border-slate-200 bg-white p-5">
      <h3 className="text-sm font-semibold">
        Площадь под кривой когорты {cohort}, показатель Retention
      </h3>

      <div className="mt-4">
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart
            data={points}
            margin={{ top: 24, right: 20, bottom: 24, left: 0 }}
          >
            <CartesianGrid stroke="#e2e8f0" />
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
              dataKey="rate"
              type="linear"
              stroke="none"
              fill={LINE}
              fillOpacity={0.18}
              isAnimationActive={false}
            />
            <Line
              dataKey="rate"
              type="linear"
              stroke={LINE}
              strokeWidth={2}
              dot={{ r: 4, strokeWidth: 2 }}
              isAnimationActive={false}
            >
              <LabelList
                dataKey="rate"
                position="top"
                offset={10}
                formatter={(value) => toPercent(Number(value))}
                style={{ fontSize: 12, fill: '#334155' }}
              />
            </Line>
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {revealed ? (
        <div className="mt-5 border-t border-slate-200 pt-4">
          <ul className="space-y-1 font-mono text-sm text-slate-700">
            {segments.map((segment) => (
              <li key={segment.from.day} className="tabular-nums">
                дни {segment.from.day}–{segment.to.day}: (
                {segment.from.rate.toFixed(3)} + {segment.to.rate.toFixed(3)}) /
                2 × {segment.width} ={' '}
                <span className="font-semibold text-slate-900">
                  {segment.area.toFixed(1)}
                </span>
              </li>
            ))}
          </ul>

          <p className="mt-4 text-lg font-semibold tabular-nums">
            LT ≈ {total.toFixed(1)} дня
          </p>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="mt-4 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:border-slate-400"
        >
          Показать ответ
        </button>
      )}
    </section>
  )
}
